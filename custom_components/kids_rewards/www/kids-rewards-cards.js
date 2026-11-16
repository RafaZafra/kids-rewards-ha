var B=globalThis,W=B.ShadowRoot&&(B.ShadyCSS===void 0||B.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Y=Symbol(),fe=new WeakMap,T=class{constructor(e,t,r){if(this._$cssResult$=!0,r!==Y)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(W&&e===void 0){let r=t!==void 0&&t.length===1;r&&(e=fe.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),r&&fe.set(t,e))}return e}toString(){return this.cssText}},_e=s=>new T(typeof s=="string"?s:s+"",void 0,Y),b=(s,...e)=>{let t=s.length===1?s[0]:e.reduce((r,a,o)=>r+(i=>{if(i._$cssResult$===!0)return i.cssText;if(typeof i=="number")return i;throw Error("Value passed to 'css' function must be a 'css' function result: "+i+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(a)+s[o+1],s[0]);return new T(t,s,Y)},be=(s,e)=>{if(W)s.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let r=document.createElement("style"),a=B.litNonce;a!==void 0&&r.setAttribute("nonce",a),r.textContent=t.cssText,s.appendChild(r)}},ee=W?s=>s:s=>s instanceof CSSStyleSheet?(e=>{let t="";for(let r of e.cssRules)t+=r.cssText;return _e(t)})(s):s;var{is:Oe,defineProperty:Ue,getOwnPropertyDescriptor:Ie,getOwnPropertyNames:Le,getOwnPropertySymbols:De,getPrototypeOf:qe}=Object,V=globalThis,ve=V.trustedTypes,Be=ve?ve.emptyScript:"",We=V.reactiveElementPolyfillSupport,R=(s,e)=>s,te={toAttribute(s,e){switch(e){case Boolean:s=s?Be:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,e){let t=s;switch(e){case Boolean:t=s!==null;break;case Number:t=s===null?null:Number(s);break;case Object:case Array:try{t=JSON.parse(s)}catch{t=null}}return t}},ye=(s,e)=>!Oe(s,e),$e={attribute:!0,type:String,converter:te,reflect:!1,useDefault:!1,hasChanged:ye};Symbol.metadata??=Symbol("metadata"),V.litPropertyMetadata??=new WeakMap;var v=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=$e){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let r=Symbol(),a=this.getPropertyDescriptor(e,r,t);a!==void 0&&Ue(this.prototype,e,a)}}static getPropertyDescriptor(e,t,r){let{get:a,set:o}=Ie(this.prototype,e)??{get(){return this[t]},set(i){this[t]=i}};return{get:a,set(i){let l=a?.call(this);o?.call(this,i),this.requestUpdate(e,l,r)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??$e}static _$Ei(){if(this.hasOwnProperty(R("elementProperties")))return;let e=qe(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(R("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(R("properties"))){let t=this.properties,r=[...Le(t),...De(t)];for(let a of r)this.createProperty(a,t[a])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[r,a]of t)this.elementProperties.set(r,a)}this._$Eh=new Map;for(let[t,r]of this.elementProperties){let a=this._$Eu(t,r);a!==void 0&&this._$Eh.set(a,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let r=new Set(e.flat(1/0).reverse());for(let a of r)t.unshift(ee(a))}else e!==void 0&&t.push(ee(e));return t}static _$Eu(e,t){let r=t.attribute;return r===!1?void 0:typeof r=="string"?r:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let r of t.keys())this.hasOwnProperty(r)&&(e.set(r,this[r]),delete this[r]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return be(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,r){this._$AK(e,r)}_$ET(e,t){let r=this.constructor.elementProperties.get(e),a=this.constructor._$Eu(e,r);if(a!==void 0&&r.reflect===!0){let o=(r.converter?.toAttribute!==void 0?r.converter:te).toAttribute(t,r.type);this._$Em=e,o==null?this.removeAttribute(a):this.setAttribute(a,o),this._$Em=null}}_$AK(e,t){let r=this.constructor,a=r._$Eh.get(e);if(a!==void 0&&this._$Em!==a){let o=r.getPropertyOptions(a),i=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:te;this._$Em=a;let l=i.fromAttribute(t,o.type);this[a]=l??this._$Ej?.get(a)??l,this._$Em=null}}requestUpdate(e,t,r,a=!1,o){if(e!==void 0){let i=this.constructor;if(a===!1&&(o=this[e]),r??=i.getPropertyOptions(e),!((r.hasChanged??ye)(o,t)||r.useDefault&&r.reflect&&o===this._$Ej?.get(e)&&!this.hasAttribute(i._$Eu(e,r))))return;this.C(e,t,r)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:r,reflect:a,wrapped:o},i){r&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,i??t??this[e]),o!==!0||i!==void 0)||(this._$AL.has(e)||(this.hasUpdated||r||(t=void 0),this._$AL.set(e,t)),a===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[a,o]of this._$Ep)this[a]=o;this._$Ep=void 0}let r=this.constructor.elementProperties;if(r.size>0)for(let[a,o]of r){let{wrapped:i}=o,l=this[a];i!==!0||this._$AL.has(a)||l===void 0||this.C(a,void 0,o,l)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(r=>r.hostUpdate?.()),this.update(t)):this._$EM()}catch(r){throw e=!1,this._$EM(),r}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};v.elementStyles=[],v.shadowRootOptions={mode:"open"},v[R("elementProperties")]=new Map,v[R("finalized")]=new Map,We?.({ReactiveElement:v}),(V.reactiveElementVersions??=[]).push("2.1.2");var le=globalThis,xe=s=>s,K=le.trustedTypes,Ae=K?K.createPolicy("lit-html",{createHTML:s=>s}):void 0,je="$lit$",y=`lit$${Math.random().toFixed(9).slice(2)}$`,Pe="?"+y,Ve=`<${Pe}>`,w=document,M=()=>w.createComment(""),z=s=>s===null||typeof s!="object"&&typeof s!="function",ce=Array.isArray,Ke=s=>ce(s)||typeof s?.[Symbol.iterator]=="function",re=`[ 	
\f\r]`,N=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,we=/-->/g,ke=/>/g,x=RegExp(`>|${re}(?:([^\\s"'>=/]+)(${re}*=${re}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Se=/'/g,Ee=/"/g,He=/^(?:script|style|textarea|title)$/i,de=s=>(e,...t)=>({_$litType$:s,strings:e,values:t}),h=de(1),S=de(2),dt=de(3),k=Symbol.for("lit-noChange"),c=Symbol.for("lit-nothing"),Ce=new WeakMap,A=w.createTreeWalker(w,129);function Te(s,e){if(!ce(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return Ae!==void 0?Ae.createHTML(e):e}var Fe=(s,e)=>{let t=s.length-1,r=[],a,o=e===2?"<svg>":e===3?"<math>":"",i=N;for(let l=0;l<t;l++){let n=s[l],p,m,u=-1,_=0;for(;_<n.length&&(i.lastIndex=_,m=i.exec(n),m!==null);)_=i.lastIndex,i===N?m[1]==="!--"?i=we:m[1]!==void 0?i=ke:m[2]!==void 0?(He.test(m[2])&&(a=RegExp("</"+m[2],"g")),i=x):m[3]!==void 0&&(i=x):i===x?m[0]===">"?(i=a??N,u=-1):m[1]===void 0?u=-2:(u=i.lastIndex-m[2].length,p=m[1],i=m[3]===void 0?x:m[3]==='"'?Ee:Se):i===Ee||i===Se?i=x:i===we||i===ke?i=N:(i=x,a=void 0);let $=i===x&&s[l+1].startsWith("/>")?" ":"";o+=i===N?n+Ve:u>=0?(r.push(p),n.slice(0,u)+je+n.slice(u)+y+$):n+y+(u===-2?l:$)}return[Te(s,o+(s[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),r]},O=class s{constructor({strings:e,_$litType$:t},r){let a;this.parts=[];let o=0,i=0,l=e.length-1,n=this.parts,[p,m]=Fe(e,t);if(this.el=s.createElement(p,r),A.currentNode=this.el.content,t===2||t===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(a=A.nextNode())!==null&&n.length<l;){if(a.nodeType===1){if(a.hasAttributes())for(let u of a.getAttributeNames())if(u.endsWith(je)){let _=m[i++],$=a.getAttribute(u).split(y),q=/([.?@])?(.*)/.exec(_);n.push({type:1,index:o,name:q[2],strings:$,ctor:q[1]==="."?se:q[1]==="?"?oe:q[1]==="@"?ie:C}),a.removeAttribute(u)}else u.startsWith(y)&&(n.push({type:6,index:o}),a.removeAttribute(u));if(He.test(a.tagName)){let u=a.textContent.split(y),_=u.length-1;if(_>0){a.textContent=K?K.emptyScript:"";for(let $=0;$<_;$++)a.append(u[$],M()),A.nextNode(),n.push({type:2,index:++o});a.append(u[_],M())}}}else if(a.nodeType===8)if(a.data===Pe)n.push({type:2,index:o});else{let u=-1;for(;(u=a.data.indexOf(y,u+1))!==-1;)n.push({type:7,index:o}),u+=y.length-1}o++}}static createElement(e,t){let r=w.createElement("template");return r.innerHTML=e,r}};function E(s,e,t=s,r){if(e===k)return e;let a=r!==void 0?t._$Co?.[r]:t._$Cl,o=z(e)?void 0:e._$litDirective$;return a?.constructor!==o&&(a?._$AO?.(!1),o===void 0?a=void 0:(a=new o(s),a._$AT(s,t,r)),r!==void 0?(t._$Co??=[])[r]=a:t._$Cl=a),a!==void 0&&(e=E(s,a._$AS(s,e.values),a,r)),e}var ae=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:r}=this._$AD,a=(e?.creationScope??w).importNode(t,!0);A.currentNode=a;let o=A.nextNode(),i=0,l=0,n=r[0];for(;n!==void 0;){if(i===n.index){let p;n.type===2?p=new U(o,o.nextSibling,this,e):n.type===1?p=new n.ctor(o,n.name,n.strings,this,e):n.type===6&&(p=new ne(o,this,e)),this._$AV.push(p),n=r[++l]}i!==n?.index&&(o=A.nextNode(),i++)}return A.currentNode=w,a}p(e){let t=0;for(let r of this._$AV)r!==void 0&&(r.strings!==void 0?(r._$AI(e,r,t),t+=r.strings.length-2):r._$AI(e[t])),t++}},U=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,r,a){this.type=2,this._$AH=c,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=r,this.options=a,this._$Cv=a?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=E(this,e,t),z(e)?e===c||e==null||e===""?(this._$AH!==c&&this._$AR(),this._$AH=c):e!==this._$AH&&e!==k&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):Ke(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==c&&z(this._$AH)?this._$AA.nextSibling.data=e:this.T(w.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:r}=e,a=typeof r=="number"?this._$AC(e):(r.el===void 0&&(r.el=O.createElement(Te(r.h,r.h[0]),this.options)),r);if(this._$AH?._$AD===a)this._$AH.p(t);else{let o=new ae(a,this),i=o.u(this.options);o.p(t),this.T(i),this._$AH=o}}_$AC(e){let t=Ce.get(e.strings);return t===void 0&&Ce.set(e.strings,t=new O(e)),t}k(e){ce(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,r,a=0;for(let o of e)a===t.length?t.push(r=new s(this.O(M()),this.O(M()),this,this.options)):r=t[a],r._$AI(o),a++;a<t.length&&(this._$AR(r&&r._$AB.nextSibling,a),t.length=a)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let r=xe(e).nextSibling;xe(e).remove(),e=r}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},C=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,r,a,o){this.type=1,this._$AH=c,this._$AN=void 0,this.element=e,this.name=t,this._$AM=a,this.options=o,r.length>2||r[0]!==""||r[1]!==""?(this._$AH=Array(r.length-1).fill(new String),this.strings=r):this._$AH=c}_$AI(e,t=this,r,a){let o=this.strings,i=!1;if(o===void 0)e=E(this,e,t,0),i=!z(e)||e!==this._$AH&&e!==k,i&&(this._$AH=e);else{let l=e,n,p;for(e=o[0],n=0;n<o.length-1;n++)p=E(this,l[r+n],t,n),p===k&&(p=this._$AH[n]),i||=!z(p)||p!==this._$AH[n],p===c?e=c:e!==c&&(e+=(p??"")+o[n+1]),this._$AH[n]=p}i&&!a&&this.j(e)}j(e){e===c?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},se=class extends C{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===c?void 0:e}},oe=class extends C{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==c)}},ie=class extends C{constructor(e,t,r,a,o){super(e,t,r,a,o),this.type=5}_$AI(e,t=this){if((e=E(this,e,t,0)??c)===k)return;let r=this._$AH,a=e===c&&r!==c||e.capture!==r.capture||e.once!==r.once||e.passive!==r.passive,o=e!==c&&(r===c||a);a&&this.element.removeEventListener(this.name,this,r),o&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},ne=class{constructor(e,t,r){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=r}get _$AU(){return this._$AM._$AU}_$AI(e){E(this,e)}};var Ze=le.litHtmlPolyfillSupport;Ze?.(O,U),(le.litHtmlVersions??=[]).push("3.3.3");var Re=(s,e,t)=>{let r=t?.renderBefore??e,a=r._$litPart$;if(a===void 0){let o=t?.renderBefore??null;r._$litPart$=a=new U(e.insertBefore(M(),o),o,void 0,t??{})}return a._$AI(s),a};var he=globalThis,f=class extends v{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Re(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return k}};f._$litElement$=!0,f.finalized=!0,he.litElementHydrateSupport?.({LitElement:f});var Ge=he.litElementPolyfillSupport;Ge?.({LitElement:f});(he.litElementVersions??=[]).push("4.2.2");var F=b`
  :host {
    --kr-hoja: var(--kr-color-accion, #2f7d4f);
    --kr-hoja-suave: var(--kr-color-accion-suave, rgba(47, 125, 79, 0.14));
    --kr-sol: var(--kr-color-pendiente, #e2a814);
    --kr-sol-suave: var(--kr-color-pendiente-suave, rgba(226, 168, 20, 0.16));
    --kr-error: var(--error-color, #b3261e);
    --kr-texto: var(--primary-text-color, #1f2d24);
    --kr-texto-suave: var(--secondary-text-color, #4c5e52);
    --kr-linea: var(--divider-color, #e1ebdf);
    /* Translúcido: sobre un fondo oscuro no se queda negro ni sobre uno claro desaparece. */
    --kr-fondo-tarea: var(--kr-color-fondo-tarea, rgba(127, 127, 127, 0.14));
    --kr-radio: var(--ha-card-border-radius, 16px);
    --kr-toque: 48px;
  }
  ha-card {
    padding: 16px;
    color: var(--kr-texto);
  }
  .avatar {
    flex: none;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-size: 26px;
    background: var(--kr-hoja-suave);
    color: var(--kr-hoja);
    font-weight: 700;
  }
  .avatar.grande {
    width: 56px;
    height: 56px;
    font-size: 32px;
  }
  .nombre {
    font-weight: 700;
    font-size: 18px;
    line-height: 1.2;
  }
  .resumen {
    font-size: 14px;
    color: var(--kr-texto-suave);
    font-variant-numeric: tabular-nums;
  }
  .error {
    color: var(--kr-error);
    font-size: 14px;
  }
`;var Je="kids_rewards";function Qe(s,e){let t=s.entities?.[e];return t===void 0||t.platform===Je}var g=s=>typeof s=="string"&&s!==""?s:null,I=s=>s==null||s===""||isNaN(Number(s))?null:Number(s);function L(s){let e=new Map,t=[],r=[];for(let[a,o]of Object.entries(s.states)){if(!a.startsWith("sensor.")||!Qe(s,a))continue;let i=o.attributes,l=g(i.hijo_id);l!==null&&(Array.isArray(i.tareas)?e.set(l,{id:l,entity_id:a,nombre:g(i.nombre)??g(i.friendly_name)??"",avatar:g(i.avatar),pin_activo:i.pin_activo===!0,orden:I(i.orden)??0,dia:g(i.dia),tareas:i.tareas.map(n=>({asignacion_id:String(n.asignacion_id),nombre:String(n.nombre),pictograma:g(n.pictograma),valor:I(n.valor),estado:n.estado==="aprobado"||n.estado==="pendiente"?n.estado:null,se_puede_deshacer:n.se_puede_deshacer===!0,es_obligatoria:n.es_obligatoria!==!1})),saldos:[],rachas:[]}):g(i.metrica_id)!==null&&o.state!=="unavailable"?t.push([l,{entity_id:a,nombre:g(i.nombre)??"",valor:I(o.state)??0,unidad:g(i.unit_of_measurement),clase:g(i.clase)??""}]):g(i.regla_id)!==null&&o.state!=="unavailable"&&r.push([l,{entity_id:a,nombre:g(i.nombre)??"",tipo:g(i.tipo)??"racha",longitud:I(o.state)??0,umbral:I(i.umbral)}]))}for(let[a,o]of t)e.get(a)?.saldos.push(o);for(let[a,o]of r)e.get(a)?.rachas.push(o);return[...e.values()].sort((a,o)=>a.orden-o.orden||a.nombre.localeCompare(o.nombre))}function Z(s,e){if(!Array.isArray(e)||e.length===0)return s;let t=e.map(r=>String(r).toLocaleLowerCase());return s.filter(r=>t.includes(r.id.toLocaleLowerCase())||t.includes(r.nombre.toLocaleLowerCase()))}function G(s){return s.rachas.filter(t=>t.tipo==="racha").reduce((t,r)=>t===null||r.longitud>t.longitud?r:t,null)}var Xe={zorro:"\u{1F98A}",fox:"\u{1F98A}",panda:"\u{1F43C}",oso_panda:"\u{1F43C}",rana:"\u{1F438}",frog:"\u{1F438}",leon:"\u{1F981}",lion:"\u{1F981}",tigre:"\u{1F42F}",tiger:"\u{1F42F}",oso:"\u{1F43B}",bear:"\u{1F43B}",conejo:"\u{1F430}",rabbit:"\u{1F430}",gato:"\u{1F431}",cat:"\u{1F431}",perro:"\u{1F436}",dog:"\u{1F436}",koala:"\u{1F428}",pinguino:"\u{1F427}",penguin:"\u{1F427}",buho:"\u{1F989}",owl:"\u{1F989}",unicornio:"\u{1F984}",unicorn:"\u{1F984}",dragon:"\u{1F432}",pulpo:"\u{1F419}",octopus:"\u{1F419}",tortuga:"\u{1F422}",turtle:"\u{1F422}",mono:"\u{1F435}",monkey:"\u{1F435}",cerdo:"\u{1F437}",pig:"\u{1F437}",vaca:"\u{1F42E}",cow:"\u{1F42E}",raton:"\u{1F42D}",mouse:"\u{1F42D}",pollito:"\u{1F425}",chick:"\u{1F425}",ballena:"\u{1F433}",whale:"\u{1F433}",delfin:"\u{1F42C}",dolphin:"\u{1F42C}",abeja:"\u{1F41D}",bee:"\u{1F41D}",mariposa:"\u{1F98B}",butterfly:"\u{1F98B}",dinosaurio:"\u{1F996}",dinosaur:"\u{1F996}",caballo:"\u{1F434}",horse:"\u{1F434}",elefante:"\u{1F418}",elephant:"\u{1F418}",jirafa:"\u{1F992}",giraffe:"\u{1F992}",futbol:"\u26BD",football:"\u26BD",soccer:"\u26BD",baloncesto:"\u{1F3C0}",basketball:"\u{1F3C0}",tenis:"\u{1F3BE}",tennis:"\u{1F3BE}",beisbol:"\u26BE",baseball:"\u26BE",rugby:"\u{1F3C9}",voleibol:"\u{1F3D0}",volleyball:"\u{1F3D0}",patinete:"\u{1F6F4}",scooter:"\u{1F6F4}",monopatin:"\u{1F6F9}",skateboard:"\u{1F6F9}",bicicleta:"\u{1F6B2}",bicycle:"\u{1F6B2}",bike:"\u{1F6B2}",coche:"\u{1F697}",car:"\u{1F697}",coche_carreras:"\u{1F3CE}\uFE0F",race_car:"\u{1F3CE}\uFE0F",moto:"\u{1F3CD}\uFE0F",motorcycle:"\u{1F3CD}\uFE0F",cohete:"\u{1F680}",rocket:"\u{1F680}",avion:"\u2708\uFE0F",plane:"\u2708\uFE0F",barco:"\u26F5",boat:"\u26F5",tren:"\u{1F682}",train:"\u{1F682}",guitarra:"\u{1F3B8}",guitar:"\u{1F3B8}",estrella:"\u2B50",star:"\u2B50",arcoiris:"\u{1F308}",rainbow:"\u{1F308}",robot:"\u{1F916}",alien:"\u{1F47D}",princesa:"\u{1F478}",princess:"\u{1F478}",superheroe:"\u{1F9B8}",superhero:"\u{1F9B8}"};function Ye(s){return s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase().replace(/[\s-]+/g,"_")}function D(s){let e=s.avatar;return e!==null&&[...e].length<=2?e:(e!==null?Xe[Ye(e)]:void 0)??(s.nombre[0]??"?").toLocaleUpperCase()}function Ne(s,e="todas"){let t=e==="obligatorias"?s.filter(r=>r.es_obligatoria||r.estado!==null):s;return{hechas:t.filter(r=>r.estado!==null).length,total:t.length}}var et={check:[S`<path d="M5 12.5l4.5 4.5L19 7.5" />`],deshacer:[S`<path d="M9 14 4 9l5-5" />`,S`<path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />`],candado:[S`<rect x="5" y="10.5" width="14" height="10" rx="2.5" />`,S`<path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />`]};function J(s,e=20){return S`<svg class="icono" width=${e} height=${e} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${et[s]}</svg>`}var pe="kids-rewards:pin:",Q=class{constructor(e,t,r){this.hass=e;this.almacen=t;this.panel=r}recordado(e){try{return this.almacen?.getItem(pe+e)??null}catch{return null}}marcar(e,t,r){return this.llamar("marcar_tarea",e,t,r)}desmarcar(e,t,r){return this.llamar("desmarcar_tarea",e,t,r===void 0?void 0:{...r,recordar:!1})}async llamar(e,t,r,a){let o={hijo_id:t.id,asignacion_id:r};if(a!==void 0)o.pin=a.pin,a.recordar&&(o.recordar_pin=!0,o.descripcion_dispositivo=this.panel);else if(t.pin_activo){let i=this.recordado(t.id);if(i===null)return{ok:!1,codigo:"pin_necesario",detalle:""};o.pin_recordado=i}try{let l=(await this.hass.connection.sendMessagePromise({type:"call_service",domain:"kids_rewards",service:e,service_data:o,return_response:!0})).response??{};return typeof l.pin_recordado=="string"&&this.guardar(t.id,l.pin_recordado),{ok:!0,estado:String(l.estado??"")}}catch(i){let l=i,n=l.translation_placeholders?.codigo??/\((\w+)\)\s*$/.exec(l.message??"")?.[1]??l.code??"error";if(n==="pin_recordado_invalido")return this.olvidar(t.id),{ok:!1,codigo:"pin_necesario",detalle:""};let p=l.translation_placeholders?.detalle??l.message??"";return{ok:!1,codigo:n,detalle:p}}}guardar(e,t){try{this.almacen?.setItem(pe+e,t)}catch{}}olvidar(e){try{this.almacen?.removeItem(pe+e)}catch{}}};function Me(){try{return window.localStorage}catch{return null}}var tt={tareas_hoy:"Tareas de hoy",marcar:"Hecho",desmarcar:"Desmarcar",hecha:"Hecha",verificada:"verificada por un padre",solo_padres:"La ha marcado o verificado un padre: solo se desmarca desde la app de padres.",pulsa_desmarcar:"pulsa para desmarcar",error_desmarcar:"No se ha podido desmarcar",pendiente:"Pendiente de verificar",sin_tareas:"Hoy no tiene tareas",sin_hijos:"No hay hijos: configura la integraci\xF3n Kids Rewards.",de_hoy:"{hechas} de {total} hoy",dias:"{n} d\xEDas",pin_de:"PIN de {nombre}",recordar:"Recordar en este panel",cancelar:"Cancelar",borrar:"Borrar",error:"No se ha podido marcar",hijo_no_encontrado:"No se encuentra a {hijo}.",titulo:"T\xEDtulo",hijos:"Hijos (vac\xEDo: todos)",hijo:"Hijo",mostrar_saldos:"Mostrar saldos",mostrar_rachas:"Mostrar rachas",pictogramas:"Tama\xF1o de los pictogramas",hechas_abajo:"Las tareas hechas, al final",panel:"Nombre de este panel (para recordar el PIN)",progreso:"La barra de progreso cuenta",progreso_todas:"Todas las tareas",progreso_obligatorias:"Las obligatorias y las opcionales hechas",sin_obligatorias:"Hoy no tiene tareas obligatorias",tap_action:"Al pulsar la tarjeta",obligatoria:"Obligatoria",marcar_obligatorias:"Marcar las tareas obligatorias con \u{1F4CC}"},rt={tareas_hoy:"Today's chores",marcar:"Done",desmarcar:"Undo",hecha:"Done",verificada:"checked by a parent",solo_padres:"A parent marked or checked it: it can only be undone from the parents\u2019 app.",pulsa_desmarcar:"tap to undo",error_desmarcar:"Could not undo the chore",pendiente:"Waiting for a parent",sin_tareas:"No chores today",sin_hijos:"No children found: set up the Kids Rewards integration.",de_hoy:"{hechas} of {total} today",dias:"{n} days",pin_de:"{nombre}'s PIN",recordar:"Remember on this panel",cancelar:"Cancel",borrar:"Delete",error:"Could not mark the chore",hijo_no_encontrado:"{hijo} not found.",titulo:"Title",hijos:"Children (empty: all)",hijo:"Child",mostrar_saldos:"Show balances",mostrar_rachas:"Show streaks",pictogramas:"Pictogram size",hechas_abajo:"Move done chores to the end",panel:"Name of this panel (to remember the PIN)",progreso:"The progress bar counts",progreso_todas:"All chores",progreso_obligatorias:"Required chores and optional ones done",sin_obligatorias:"No required chores today",tap_action:"Tap action",obligatoria:"Required",marcar_obligatorias:"Mark required chores with \u{1F4CC}"};function ze(s){return(s?.locale?.language??s?.language??"es").startsWith("es")?"es":"en"}function d(s,e,t={}){return(ze(s)==="es"?tt:rt)[e].replace(/\{(\w+)\}/g,(a,o)=>String(t[o]??""))}function ue(s,e){if(e===null)return"";let t=new Date(`${e}T12:00:00Z`);return new Intl.DateTimeFormat(ze(s),{weekday:"long",day:"numeric",timeZone:"UTC"}).format(t)}function at(s,e){return e?[...s.filter(t=>t.estado===null),...s.filter(t=>t.estado!==null)]:s}var st=6,ot=5;function me(s){return s.clase==="puntos"?`\u2B50 ${s.valor}`:`${s.valor}${s.unidad?` ${s.unidad}`:""}`}var j=class extends f{constructor(){super(...arguments);this._config={type:"custom:kids-rewards-panel-card"};this._ocupadas=new Set;this._errores=new Map;this._pin=null;this._confirmar=null;this._aviso=null;this._ocupadoPin=!1}static getStubConfig(){return{type:"custom:kids-rewards-panel-card",mostrar_saldos:!0,mostrar_rachas:!0}}static getConfigForm(){return{schema:[{name:"titulo",selector:{text:{}}},{name:"hijos",selector:{text:{multiple:!0}}},{name:"mostrar_saldos",selector:{boolean:{}}},{name:"mostrar_rachas",selector:{boolean:{}}},{name:"pictogramas",selector:{select:{options:["normal","grande"],mode:"dropdown"}}},{name:"hechas_abajo",selector:{boolean:{}}},{name:"marcar_obligatorias",selector:{boolean:{}}},{name:"panel",selector:{text:{}}}],computeLabel:t=>d(void 0,t.name)}}setConfig(t){this._config={mostrar_saldos:!0,mostrar_rachas:!0,pictogramas:"normal",hechas_abajo:!0,marcar_obligatorias:!0,...t}}getCardSize(){return 6}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}get marcador(){return new Q(this.hass,Me(),this._config.panel||"Panel de Home Assistant")}avisar(t){clearTimeout(this._temporizadorAviso),this._aviso=t,this._temporizadorAviso=setTimeout(()=>this._aviso=null,ot*1e3)}preguntar(t){clearTimeout(this._temporizador),this._confirmar=t,t!==null&&(this._temporizador=setTimeout(()=>this._confirmar=null,st*1e3))}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this._temporizador)}async marcar(t,r,a,o="marcar"){let i=`${t.id}|${r.asignacion_id}`;this.preguntar(null),this._ocupadas=new Set(this._ocupadas).add(i),this._errores.delete(t.id),a!==void 0&&(this._ocupadoPin=!0);try{let l=o==="marcar"?await this.marcador.marcar(t,r.asignacion_id,a):await this.marcador.desmarcar(t,r.asignacion_id,a);if(l.ok){this._pin=null;return}if(l.codigo==="pin_necesario"||a!==void 0&&l.codigo.startsWith("pin_")){this._pin={hijo:t,asignacionId:r.asignacion_id,accion:o,mensaje:a!==void 0?l.detalle:""},this.renderRoot.querySelector("kr-teclado-pin")?.reiniciar();return}this._pin=null,this._errores=new Map(this._errores).set(t.id,l.detalle||d(this.hass,o==="marcar"?"error":"error_desmarcar"))}finally{this._ocupadoPin=!1;let l=new Set(this._ocupadas);l.delete(i),this._ocupadas=l}}conPin(t){let r=this._pin;if(r===null)return;let a=r.hijo.tareas.find(o=>o.asignacion_id===r.asignacionId);a!==void 0&&this.marcar(r.hijo,a,t.detail,r.accion)}render(){if(this.hass===void 0)return c;let t=Z(L(this.hass),this._config.hijos),r=t.find(o=>o.dia!==null)?.dia??null,a=t.length===1&&!this._config.titulo;return h`
      <ha-card>
        ${a?c:h`<div class="cabecera">
              <span class="titulo">${this._config.titulo||d(this.hass,"tareas_hoy")}</span>
              <span class="dia">${ue(this.hass,r)}</span>
            </div>`}
        ${t.length===0?h`<p class="vacio">${d(this.hass,"sin_hijos")}</p>`:h`<div class="columnas">${t.map(o=>this.columna(o,a?ue(this.hass,r):null))}</div>`}
        ${this._pin!==null?h`<kr-teclado-pin
              .hass=${this.hass}
              .nombre=${this._pin.hijo.nombre}
              .avatar=${D(this._pin.hijo)}
              .mensaje=${this._pin.mensaje}
              .ocupado=${this._ocupadoPin}
              @pin=${this.conPin}
              @cancelar=${()=>this._pin=null}
            ></kr-teclado-pin>`:c}
      </ha-card>
    `}columna(t,r){let a=this._config.mostrar_rachas?G(t):null,o=this._config.mostrar_saldos?t.saldos.map(me):[],i=this._errores.get(t.id);return h`
      <section class="columna">
        <div class="hijo">
          <span class="avatar">${D(t)}</span>
          <div class="datos-hijo">
            <div class="nombre">${t.nombre}</div>
            <div class="resumen">${[...o,...a?[`\u{1F525} ${a.longitud}`]:[]].join(" \xB7 ")}</div>
          </div>
          ${r!==null?h`<span class="dia">${r}</span>`:c}
        </div>
        ${t.tareas.length===0?h`<p class="vacio">${d(this.hass,"sin_tareas")}</p>`:c}
        ${at(t.tareas,this._config.hechas_abajo!==!1).map(l=>this.fila(t,l))}
        ${this._aviso?.startsWith(`${t.id}|`)?h`<p class="aviso" role="status">${d(this.hass,"solo_padres")}</p>`:c}
        ${i?h`<p class="error" role="alert">${i}</p>`:c}
      </section>
    `}fila(t,r){let a=`${t.id}|${r.asignacion_id}`,o=this._ocupadas.has(a);return h`
      <div class="tarea ${r.estado??""} ${this._config.pictogramas==="grande"?"grande":""}">
        <span class="picto" aria-hidden="true">${r.pictograma??"\u2022"}</span>
        <span class="nombre-tarea"
          >${r.nombre}${r.es_obligatoria&&this._config.marcar_obligatorias!==!1?h` <span class="obligatoria" role="img" title=${d(this.hass,"obligatoria")} aria-label=${d(this.hass,"obligatoria")}>📌</span>`:c}</span
        >
        ${r.estado===null?h`<button
              class="marcar"
              ?disabled=${o}
              aria-label=${`${d(this.hass,"marcar")}: ${r.nombre}`}
              title=${d(this.hass,"marcar")}
              @click=${()=>this.marcar(t,r)}
            >
              ${o?"\u2026":h`${J("check")}<span class="texto-boton">${d(this.hass,"marcar")}</span>`}
            </button>`:this._confirmar===a?h`<span class="confirmar">
                <button
                  class="desmarcar"
                  aria-label=${`${d(this.hass,"desmarcar")}: ${r.nombre}`}
                  title=${d(this.hass,"desmarcar")}
                  @click=${()=>this.marcar(t,r,void 0,"desmarcar")}
                >
                  ${J("deshacer",16)}<span class="texto-boton">${d(this.hass,"desmarcar")}</span>
                </button>
                <button class="no" aria-label=${d(this.hass,"cancelar")} @click=${()=>this.preguntar(null)}>✕</button>
              </span>`:this.marca(r,a,o)}
      </div>
    `}marca(t,r,a){let o=t.estado==="pendiente",i=d(this.hass,o?"pendiente":"hecha"),l=a?"\u2026":o?"\u23F3":"\u2713";if(!t.se_puede_deshacer){let p=`${i} \xB7 ${d(this.hass,"verificada")}`;return h`<button class="marca bloqueada ${o?"pendiente":"hecha"}" title=${p} aria-label=${p} @click=${()=>this.avisar(r)}>
        ${l}${J("candado",12)}
      </button>`}let n=`${i} \xB7 ${d(this.hass,"pulsa_desmarcar")}`;return h`<button
      class="marca boton ${o?"pendiente":"hecha"}"
      title=${n}
      aria-label=${n}
      ?disabled=${a}
      @click=${()=>this.preguntar(r)}
    >
      ${l}
    </button>`}};j.properties={hass:{attribute:!1},_config:{state:!0},_ocupadas:{state:!0},_errores:{state:!0},_pin:{state:!0},_confirmar:{state:!0},_aviso:{state:!0}},j.styles=[F,b`
      ha-card {
        position: relative;
      }
      .cabecera {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        gap: 12px;
        margin-bottom: 12px;
      }
      .titulo {
        font-size: 22px;
        font-weight: 800;
      }
      .dia {
        color: var(--kr-texto-suave);
        text-transform: capitalize;
      }
      .columnas {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 16px;
      }
      .columna {
        display: flex;
        flex-direction: column;
        gap: 8px;
        min-width: 0;
        container-type: inline-size;
      }
      .hijo {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 4px;
      }
      .datos-hijo {
        flex: 1;
        min-width: 0;
      }
      .tarea {
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: var(--kr-toque);
        padding: 4px 8px 4px 12px;
        border-radius: 12px;
        background: var(--kr-fondo-tarea);
      }
      .tarea.aprobado {
        background: var(--kr-hoja-suave);
      }
      .tarea.pendiente {
        background: var(--kr-sol-suave);
      }
      .picto {
        font-size: 22px;
        width: 28px;
        text-align: center;
      }
      .tarea.grande .picto {
        font-size: 32px;
        width: 40px;
      }
      .obligatoria {
        font-size: 0.8em;
      }
      .nombre-tarea {
        flex: 1;
        min-width: 0;
        line-height: 1.25;
        overflow-wrap: anywhere;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .marca {
        flex: none;
        width: 40px;
        min-height: 36px;
        text-align: center;
        font-size: 20px;
        font-weight: 700;
      }
      .marca.hecha {
        color: var(--kr-hoja);
      }
      .marca.boton {
        border: none;
        border-radius: 999px;
        background: none;
        font-family: inherit;
        cursor: pointer;
      }
      .marca.bloqueada {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 1px;
        width: auto;
        min-width: 40px;
        padding: 0 4px;
        border: none;
        background: none;
        font-family: inherit;
        cursor: pointer;
      }
      .marca.bloqueada .icono {
        color: var(--kr-texto-suave);
        margin-top: 6px;
      }
      .aviso {
        margin: 4px 0 0;
        padding: 8px 12px;
        border-radius: 12px;
        background: var(--kr-fondo-tarea);
        color: var(--kr-texto-suave);
        font-size: 14px;
      }
      .marca.boton:hover {
        background: var(--kr-fondo-tarea);
      }
      .marcar,
      .desmarcar,
      .no {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        min-height: 40px;
        padding: 0 14px 0 12px;
        border: none;
        border-radius: 12px;
        font-family: inherit;
        font-size: 14px;
        font-weight: 700;
        cursor: pointer;
      }
      /* Sin sitio (móvil o columna estrecha): botón cuadrado solo con el icono; el texto queda
         en aria-label y title. Mismo criterio que la app. */
      @container (max-width: 279px) {
        .marcar,
        .desmarcar {
          width: 40px;
          padding: 0;
        }
        .texto-boton {
          display: none;
        }
      }
      @media (max-width: 600px) {
        .marcar,
        .desmarcar {
          width: 40px;
          padding: 0;
        }
        .texto-boton {
          display: none;
        }
      }
      .marcar {
        background: var(--kr-hoja);
        color: #fff;
      }
      .marcar:disabled {
        opacity: 0.6;
        cursor: default;
      }
      .confirmar {
        display: flex;
        gap: 4px;
        flex: none;
      }
      .desmarcar {
        background: transparent;
        color: var(--kr-texto);
        box-shadow: inset 0 0 0 1.5px var(--kr-texto-suave);
      }
      .no {
        width: 40px;
        padding: 0;
        background: transparent;
        color: var(--kr-texto-suave);
      }
      .vacio {
        color: var(--kr-texto-suave);
        margin: 4px 0;
      }
    `];var P=class extends f{constructor(){super(...arguments);this._config={type:"custom:kids-rewards-hijo-card"}}static getStubConfig(t){return{type:"custom:kids-rewards-hijo-card",hijo:L(t)[0]?.nombre??""}}static getConfigForm(){return{schema:[{name:"hijo",required:!0,selector:{text:{}}},{name:"mostrar_saldos",selector:{boolean:{}}},{name:"mostrar_rachas",selector:{boolean:{}}},{name:"progreso",selector:{select:{mode:"dropdown",options:[{value:"todas",label:d(void 0,"progreso_todas")},{value:"obligatorias",label:d(void 0,"progreso_obligatorias")}]}}},{name:"tap_action",selector:{ui_action:{}}}],computeLabel:t=>d(void 0,t.name)}}setConfig(t){this._config={mostrar_saldos:!0,mostrar_rachas:!0,progreso:"todas",...t}}getCardSize(){return 2}getGridOptions(){return{columns:6,min_columns:3,rows:"auto"}}get pulsable(){let t=this._config.tap_action?.action;return t!==void 0&&t!=="none"}pulsar(){this.pulsable&&this.dispatchEvent(new CustomEvent("hass-action",{bubbles:!0,composed:!0,detail:{config:this._config,action:"tap"}}))}tecla(t){t.key!=="Enter"&&t.key!==" "||(t.preventDefault(),this.pulsar())}render(){if(this.hass===void 0)return c;let t=Z(L(this.hass),[this._config.hijo??""])[0];if(t===void 0)return h`<ha-card><p class="error">${d(this.hass,"hijo_no_encontrado",{hijo:this._config.hijo??""})}</p></ha-card>`;let{hechas:r,total:a}=Ne(t.tareas,this._config.progreso),o=this._config.mostrar_rachas!==!1?G(t):null,i=[...this._config.mostrar_saldos!==!1?t.saldos.map(me):[],...o?[`\u{1F525} ${o.longitud}`]:[]],l=t.tareas.length===0?d(this.hass,"sin_tareas"):d(this.hass,"sin_obligatorias"),n=this.pulsable;return h`
      <ha-card
        class=${n?"pulsable":""}
        role=${n?"button":c}
        tabindex=${n?"0":c}
        @click=${this.pulsar}
        @keydown=${this.tecla}
      >
        <div class="fila">
          <span class="avatar grande">${D(t)}</span>
          <div class="datos">
            <div class="nombre">${t.nombre}</div>
            ${i.length>0?h`<div class="resumen saldos">${i.map(p=>h`<span>${p}</span>`)}</div>`:c}
          </div>
        </div>
        ${a>0?h`<div class="barra" role="progressbar" aria-valuemin="0" aria-valuemax=${a} aria-valuenow=${r}>
                <span style="width:${Math.round(r/a*100)}%"></span>
              </div>
              <div class="resumen">${d(this.hass,"de_hoy",{hechas:r,total:a})}</div>`:h`<div class="resumen">${l}</div>`}
      </ha-card>
    `}};P.properties={hass:{attribute:!1},_config:{state:!0}},P.styles=[F,b`
      ha-card {
        display: flex;
        flex-direction: column;
        gap: 10px;
        height: 100%;
        box-sizing: border-box;
        container-type: inline-size;
      }
      ha-card.pulsable {
        cursor: pointer;
      }
      ha-card.pulsable:focus-visible {
        outline: 2px solid var(--kr-hoja);
        outline-offset: 2px;
      }
      .fila {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .datos {
        min-width: 0;
      }
      .nombre {
        font-size: clamp(15px, 9cqi, 20px);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .saldos {
        display: flex;
        flex-wrap: wrap;
        gap: 0 10px;
      }
      .saldos span {
        white-space: nowrap;
      }
      .barra {
        height: 10px;
        border-radius: 999px;
        background: var(--kr-fondo-tarea);
        overflow: hidden;
      }
      .barra span {
        display: block;
        height: 100%;
        background: var(--kr-hoja);
        border-radius: 999px;
      }
      /* Muy estrecha (3 o 4 columnas): el avatar encima y todo centrado. */
      @container (max-width: 190px) {
        .fila {
          flex-direction: column;
          gap: 6px;
          text-align: center;
        }
        .datos {
          width: 100%;
        }
        .resumen {
          text-align: center;
        }
        .saldos {
          justify-content: center;
        }
        .avatar.grande {
          width: 44px;
          height: 44px;
          font-size: 26px;
        }
      }
    `];var H=class extends f{constructor(){super(...arguments);this.nombre="";this.avatar="";this.mensaje="";this.ocupado=!1;this._pin="";this._recordar=!0}reiniciar(){this._pin=""}pulsar(t){if(!this.ocupado){if(t==="\u232B"){this._pin=this._pin.slice(0,-1);return}this._pin.length>=4||(this._pin+=t,this._pin.length===4&&this.dispatchEvent(new CustomEvent("pin",{detail:{pin:this._pin,recordar:this._recordar}})))}}render(){let t=["1","2","3","4","5","6","7","8","9","","0","\u232B"];return h`
      <div class="caja" role="dialog" aria-modal="true" aria-label=${d(this.hass,"pin_de",{nombre:this.nombre})}>
        <div class="cabecera">
          <span class="avatar">${this.avatar}</span>
          <span class="titulo">${d(this.hass,"pin_de",{nombre:this.nombre})}</span>
        </div>
        <div class="puntos" aria-hidden="true">
          ${[0,1,2,3].map(r=>h`<i class=${r<this._pin.length?"on":""}></i>`)}
        </div>
        <div class="teclas">
          ${t.map(r=>r===""?h`<span></span>`:h`<button
                  class="tecla"
                  ?disabled=${this.ocupado}
                  aria-label=${r==="\u232B"?d(this.hass,"borrar"):r}
                  @click=${()=>this.pulsar(r)}
                >
                  ${r}
                </button>`)}
        </div>
        <label class="recordar">
          <input type="checkbox" .checked=${this._recordar} @change=${r=>this._recordar=r.target.checked} />
          ${d(this.hass,"recordar")}
        </label>
        ${this.mensaje?h`<p class="mensaje" role="alert">${this.mensaje}</p>`:c}
        <button class="cancelar" @click=${()=>this.dispatchEvent(new CustomEvent("cancelar"))}>${d(this.hass,"cancelar")}</button>
      </div>
    `}};H.properties={hass:{attribute:!1},nombre:{type:String},avatar:{type:String},mensaje:{type:String},ocupado:{type:Boolean},_pin:{state:!0},_recordar:{state:!0}},H.styles=b`
    :host {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      background: rgba(0, 0, 0, 0.35);
      border-radius: var(--ha-card-border-radius, 16px);
      z-index: 2;
    }
    .caja {
      background: var(--ha-card-background, var(--card-background-color, #fff));
      color: var(--primary-text-color, #1f2d24);
      border-radius: 20px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
      min-width: 260px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
    }
    .cabecera {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
    }
    .avatar {
      font-size: 36px;
    }
    .titulo {
      font-size: 20px;
      font-weight: 700;
    }
    .puntos {
      display: flex;
      gap: 12px;
    }
    .puntos i {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      border: 2px solid var(--kr-color-accion, #2f7d4f);
    }
    .puntos i.on {
      background: var(--kr-color-accion, #2f7d4f);
    }
    .teclas {
      display: grid;
      grid-template-columns: repeat(3, 64px);
      gap: 10px;
    }
    .tecla {
      height: 56px;
      border-radius: 14px;
      border: 1px solid var(--divider-color, #e1ebdf);
      background: var(--secondary-background-color, #f5f9f4);
      color: inherit;
      font-size: 24px;
      font-weight: 700;
      cursor: pointer;
    }
    .tecla:active {
      transform: scale(0.96);
    }
    .recordar {
      display: flex;
      gap: 8px;
      align-items: center;
      font-size: 15px;
    }
    .recordar input {
      width: 22px;
      height: 22px;
    }
    .mensaje {
      margin: 0;
      color: var(--error-color, #b3261e);
      text-align: center;
      max-width: 240px;
    }
    .cancelar {
      border: none;
      background: none;
      color: var(--secondary-text-color, #4c5e52);
      font-size: 15px;
      min-height: 44px;
      cursor: pointer;
    }
  `;var ge=(s,e)=>{customElements.get(s)||customElements.define(s,e)};ge("kr-teclado-pin",H);ge("kids-rewards-panel-card",j);ge("kids-rewards-hijo-card",P);var X=window;X.customCards=X.customCards??[];for(let s of[{type:"kids-rewards-panel-card",name:"Kids Rewards: panel familiar",description:"Las tareas de hoy de cada hijo, para marcarlas desde el panel."},{type:"kids-rewards-hijo-card",name:"Kids Rewards: un hijo",description:"Saldos, racha y tareas de hoy de un hijo, en peque\xF1o."}])X.customCards.some(e=>e.type===s.type)||X.customCards.push({...s,preview:!0});
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
lit-html/lit-html.js:
lit-element/lit-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
