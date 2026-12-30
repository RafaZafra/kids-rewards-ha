"""Cliente de la API de Kids Rewards (05-api.md), sin dependencias de Home Assistant."""

from __future__ import annotations

import json as jsonlib
import uuid
from typing import Any

import aiohttp


class ErrorApi(Exception):
    """Error de la API con su código estable (RFC 9457, campo «codigo»)."""

    def __init__(self, estado: int, codigo: str, detalle: str, datos: dict[str, Any] | None = None) -> None:
        super().__init__(detalle or codigo)
        self.estado = estado
        self.codigo = codigo
        self.detalle = detalle
        self.datos = datos or {}


class ErrorAutenticacion(ErrorApi):
    """El token no vale: ha caducado, se ha revocado o no es de Home Assistant."""


class ErrorConexion(Exception):
    """No se ha podido hablar con el servidor."""


class ApiKidsRewards:
    """Lo que necesita la integración: descubrir la familia, leer el día y marcar tareas."""

    def __init__(self, sesion: aiohttp.ClientSession, url: str, token: str, idioma: str = "es") -> None:
        self._sesion = sesion
        self._base = url.rstrip("/") + "/api/v1/"
        self._token = token
        self._idioma = idioma
        self._etag_hoy: str | None = None

    async def token(self) -> dict[str, Any]:
        """El token y su familia (GET /token)."""
        return await self._pedir("GET", "token")

    async def hoy(self, familia_id: str) -> dict[str, Any] | None:
        """Tareas, saldos y rachas de hoy; None si nada ha cambiado desde la última vez (304 al ETag anterior)."""
        cabeceras = {"If-None-Match": self._etag_hoy} if self._etag_hoy else {}
        respuesta = await self._pedir("GET", f"familias/{familia_id}/hoy", cabeceras=cabeceras, con_respuesta=True)
        if respuesta is None:
            return None
        datos, etag = respuesta
        self._etag_hoy = etag
        return datos

    async def marcar(
        self,
        familia_id: str,
        asignacion_id: str,
        hijo_id: str,
        *,
        pin: str | None = None,
        pin_recordado: str | None = None,
        recordar_pin: bool = False,
        descripcion_dispositivo: str | None = None,
    ) -> dict[str, Any]:
        """Marca un completado de hoy (POST /completados), siempre con Idempotency-Key, para que un reintento no lo marque dos veces."""
        cuerpo: dict[str, Any] = {"asignacion_id": asignacion_id, "hijo_id": hijo_id}
        if pin:
            cuerpo["pin"] = pin
        if pin_recordado:
            cuerpo["pin_recordado"] = pin_recordado
        if recordar_pin:
            cuerpo["recordar_pin"] = True
            cuerpo["descripcion_dispositivo"] = descripcion_dispositivo or "Home Assistant"
        self._etag_hoy = None
        return await self._pedir(
            "POST", f"familias/{familia_id}/completados", json=cuerpo, cabeceras={"Idempotency-Key": str(uuid.uuid4())}
        )

    async def desmarcar(
        self, familia_id: str, completado_id: str, *, pin: str | None = None, pin_recordado: str | None = None
    ) -> dict[str, Any]:
        """Deshace un marcado de hoy que nadie ha verificado (POST /completados/{c}/anular)."""
        cuerpo: dict[str, Any] = {}
        if pin:
            cuerpo["pin"] = pin
        if pin_recordado:
            cuerpo["pin_recordado"] = pin_recordado
        self._etag_hoy = None
        return await self._pedir("POST", f"familias/{familia_id}/completados/{completado_id}/anular", json=cuerpo)

    async def _pedir(
        self,
        metodo: str,
        ruta: str,
        *,
        json: dict[str, Any] | None = None,
        cabeceras: dict[str, str] | None = None,
        con_respuesta: bool = False,
    ) -> Any:
        todas = {
            "Authorization": f"Bearer {self._token}",
            "Accept": "application/json",
            "Accept-Language": self._idioma,
            **(cabeceras or {}),
        }
        try:
            async with self._sesion.request(
                metodo, self._base + ruta, json=json, headers=todas, timeout=aiohttp.ClientTimeout(total=15)
            ) as r:
                if r.status == 304:
                    return None
                texto = await r.text()
                try:
                    cuerpo = jsonlib.loads(texto) if texto else {}
                except ValueError:
                    cuerpo = {}
                if r.status >= 400:
                    cuerpo = cuerpo if isinstance(cuerpo, dict) else {}
                    sin_permiso_token = cuerpo.get("codigo") == "sin_permiso" and ruta == "token"
                    clase = ErrorAutenticacion if r.status == 401 or sin_permiso_token else ErrorApi
                    raise clase(r.status, str(cuerpo.get("codigo", "error")), str(cuerpo.get("detail", "")), cuerpo)
                return (cuerpo, r.headers.get("ETag")) if con_respuesta else cuerpo
        except (aiohttp.ClientError, TimeoutError) as e:
            raise ErrorConexion(str(e)) from e
