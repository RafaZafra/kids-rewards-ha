var B=globalThis,q=B.ShadowRoot&&(B.ShadyCSS===void 0||B.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Q=Symbol(),ue=new WeakMap,H=class{constructor(e,t,s){if(this._$cssResult$=!0,s!==Q)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(q&&e===void 0){let s=t!==void 0&&t.length===1;s&&(e=ue.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),s&&ue.set(t,e))}return e}toString(){return this.cssText}},me=i=>new H(typeof i=="string"?i:i+"",void 0,Q),$=(i,...e)=>{let t=i.length===1?i[0]:e.reduce((s,r,a)=>s+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(r)+i[a+1],i[0]);return new H(t,i,Q)},ge=(i,e)=>{if(q)i.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let s=document.createElement("style"),r=B.litNonce;r!==void 0&&s.setAttribute("nonce",r),s.textContent=t.cssText,i.appendChild(s)}},X=q?i=>i:i=>i instanceof CSSStyleSheet?(e=>{let t="";for(let s of e.cssRules)t+=s.cssText;return me(t)})(i):i;var{is:Te,defineProperty:Me,getOwnPropertyDescriptor:Ue,getOwnPropertyNames:Oe,getOwnPropertySymbols:Ie,getPrototypeOf:ze}=Object,W=globalThis,fe=W.trustedTypes,Le=fe?fe.emptyScript:"",De=W.reactiveElementPolyfillSupport,R=(i,e)=>i,Y={toAttribute(i,e){switch(e){case Boolean:i=i?Le:null;break;case Object:case Array:i=i==null?i:JSON.stringify(i)}return i},fromAttribute(i,e){let t=i;switch(e){case Boolean:t=i!==null;break;case Number:t=i===null?null:Number(i);break;case Object:case Array:try{t=JSON.parse(i)}catch{t=null}}return t}},$e=(i,e)=>!Te(i,e),_e={attribute:!0,type:String,converter:Y,reflect:!1,useDefault:!1,hasChanged:$e};Symbol.metadata??=Symbol("metadata"),W.litPropertyMetadata??=new WeakMap;var v=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=_e){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let s=Symbol(),r=this.getPropertyDescriptor(e,s,t);r!==void 0&&Me(this.prototype,e,r)}}static getPropertyDescriptor(e,t,s){let{get:r,set:a}=Ue(this.prototype,e)??{get(){return this[t]},set(o){this[t]=o}};return{get:r,set(o){let c=r?.call(this);a?.call(this,o),this.requestUpdate(e,c,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??_e}static _$Ei(){if(this.hasOwnProperty(R("elementProperties")))return;let e=ze(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(R("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(R("properties"))){let t=this.properties,s=[...Oe(t),...Ie(t)];for(let r of s)this.createProperty(r,t[r])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[s,r]of t)this.elementProperties.set(s,r)}this._$Eh=new Map;for(let[t,s]of this.elementProperties){let r=this._$Eu(t,s);r!==void 0&&this._$Eh.set(r,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let s=new Set(e.flat(1/0).reverse());for(let r of s)t.unshift(X(r))}else e!==void 0&&t.push(X(e));return t}static _$Eu(e,t){let s=t.attribute;return s===!1?void 0:typeof s=="string"?s:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let s of t.keys())this.hasOwnProperty(s)&&(e.set(s,this[s]),delete this[s]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ge(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,s){this._$AK(e,s)}_$ET(e,t){let s=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,s);if(r!==void 0&&s.reflect===!0){let a=(s.converter?.toAttribute!==void 0?s.converter:Y).toAttribute(t,s.type);this._$Em=e,a==null?this.removeAttribute(r):this.setAttribute(r,a),this._$Em=null}}_$AK(e,t){let s=this.constructor,r=s._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let a=s.getPropertyOptions(r),o=typeof a.converter=="function"?{fromAttribute:a.converter}:a.converter?.fromAttribute!==void 0?a.converter:Y;this._$Em=r;let c=o.fromAttribute(t,a.type);this[r]=c??this._$Ej?.get(r)??c,this._$Em=null}}requestUpdate(e,t,s,r=!1,a){if(e!==void 0){let o=this.constructor;if(r===!1&&(a=this[e]),s??=o.getPropertyOptions(e),!((s.hasChanged??$e)(a,t)||s.useDefault&&s.reflect&&a===this._$Ej?.get(e)&&!this.hasAttribute(o._$Eu(e,s))))return;this.C(e,t,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:s,reflect:r,wrapped:a},o){s&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,o??t??this[e]),a!==!0||o!==void 0)||(this._$AL.has(e)||(this.hasUpdated||s||(t=void 0),this._$AL.set(e,t)),r===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[r,a]of this._$Ep)this[r]=a;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[r,a]of s){let{wrapped:o}=a,c=this[r];o!==!0||this._$AL.has(r)||c===void 0||this.C(r,void 0,a,c)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(t)):this._$EM()}catch(s){throw e=!1,this._$EM(),s}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};v.elementStyles=[],v.shadowRootOptions={mode:"open"},v[R("elementProperties")]=new Map,v[R("finalized")]=new Map,De?.({ReactiveElement:v}),(W.reactiveElementVersions??=[]).push("2.1.2");var oe=globalThis,ve=i=>i,V=oe.trustedTypes,ye=V?V.createPolicy("lit-html",{createHTML:i=>i}):void 0,Ee="$lit$",b=`lit$${Math.random().toFixed(9).slice(2)}$`,Ce="?"+b,Be=`<${Ce}>`,w=document,T=()=>w.createComment(""),M=i=>i===null||typeof i!="object"&&typeof i!="function",ne=Array.isArray,qe=i=>ne(i)||typeof i?.[Symbol.iterator]=="function",ee=`[ 	
\f\r]`,N=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,be=/-->/g,xe=/>/g,x=RegExp(`>|${ee}(?:([^\\s"'>=/]+)(${ee}*=${ee}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Ae=/'/g,we=/"/g,ke=/^(?:script|style|textarea|title)$/i,ce=i=>(e,...t)=>({_$litType$:i,strings:e,values:t}),h=ce(1),tt=ce(2),st=ce(3),S=Symbol.for("lit-noChange"),l=Symbol.for("lit-nothing"),Se=new WeakMap,A=w.createTreeWalker(w,129);function je(i,e){if(!ne(i)||!i.hasOwnProperty("raw"))throw Error("invalid template strings array");return ye!==void 0?ye.createHTML(e):e}var We=(i,e)=>{let t=i.length-1,s=[],r,a=e===2?"<svg>":e===3?"<math>":"",o=N;for(let c=0;c<t;c++){let n=i[c],u,m,d=-1,_=0;for(;_<n.length&&(o.lastIndex=_,m=o.exec(n),m!==null);)_=o.lastIndex,o===N?m[1]==="!--"?o=be:m[1]!==void 0?o=xe:m[2]!==void 0?(ke.test(m[2])&&(r=RegExp("</"+m[2],"g")),o=x):m[3]!==void 0&&(o=x):o===x?m[0]===">"?(o=r??N,d=-1):m[1]===void 0?d=-2:(d=o.lastIndex-m[2].length,u=m[1],o=m[3]===void 0?x:m[3]==='"'?we:Ae):o===we||o===Ae?o=x:o===be||o===xe?o=N:(o=x,r=void 0);let y=o===x&&i[c+1].startsWith("/>")?" ":"";a+=o===N?n+Be:d>=0?(s.push(u),n.slice(0,d)+Ee+n.slice(d)+b+y):n+b+(d===-2?c:y)}return[je(i,a+(i[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),s]},U=class i{constructor({strings:e,_$litType$:t},s){let r;this.parts=[];let a=0,o=0,c=e.length-1,n=this.parts,[u,m]=We(e,t);if(this.el=i.createElement(u,s),A.currentNode=this.el.content,t===2||t===3){let d=this.el.content.firstChild;d.replaceWith(...d.childNodes)}for(;(r=A.nextNode())!==null&&n.length<c;){if(r.nodeType===1){if(r.hasAttributes())for(let d of r.getAttributeNames())if(d.endsWith(Ee)){let _=m[o++],y=r.getAttribute(d).split(b),D=/([.?@])?(.*)/.exec(_);n.push({type:1,index:a,name:D[2],strings:y,ctor:D[1]==="."?se:D[1]==="?"?re:D[1]==="@"?ie:C}),r.removeAttribute(d)}else d.startsWith(b)&&(n.push({type:6,index:a}),r.removeAttribute(d));if(ke.test(r.tagName)){let d=r.textContent.split(b),_=d.length-1;if(_>0){r.textContent=V?V.emptyScript:"";for(let y=0;y<_;y++)r.append(d[y],T()),A.nextNode(),n.push({type:2,index:++a});r.append(d[_],T())}}}else if(r.nodeType===8)if(r.data===Ce)n.push({type:2,index:a});else{let d=-1;for(;(d=r.data.indexOf(b,d+1))!==-1;)n.push({type:7,index:a}),d+=b.length-1}a++}}static createElement(e,t){let s=w.createElement("template");return s.innerHTML=e,s}};function E(i,e,t=i,s){if(e===S)return e;let r=s!==void 0?t._$Co?.[s]:t._$Cl,a=M(e)?void 0:e._$litDirective$;return r?.constructor!==a&&(r?._$AO?.(!1),a===void 0?r=void 0:(r=new a(i),r._$AT(i,t,s)),s!==void 0?(t._$Co??=[])[s]=r:t._$Cl=r),r!==void 0&&(e=E(i,r._$AS(i,e.values),r,s)),e}var te=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:s}=this._$AD,r=(e?.creationScope??w).importNode(t,!0);A.currentNode=r;let a=A.nextNode(),o=0,c=0,n=s[0];for(;n!==void 0;){if(o===n.index){let u;n.type===2?u=new O(a,a.nextSibling,this,e):n.type===1?u=new n.ctor(a,n.name,n.strings,this,e):n.type===6&&(u=new ae(a,this,e)),this._$AV.push(u),n=s[++c]}o!==n?.index&&(a=A.nextNode(),o++)}return A.currentNode=w,r}p(e){let t=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(e,s,t),t+=s.strings.length-2):s._$AI(e[t])),t++}},O=class i{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,s,r){this.type=2,this._$AH=l,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=s,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=E(this,e,t),M(e)?e===l||e==null||e===""?(this._$AH!==l&&this._$AR(),this._$AH=l):e!==this._$AH&&e!==S&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):qe(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==l&&M(this._$AH)?this._$AA.nextSibling.data=e:this.T(w.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:s}=e,r=typeof s=="number"?this._$AC(e):(s.el===void 0&&(s.el=U.createElement(je(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===r)this._$AH.p(t);else{let a=new te(r,this),o=a.u(this.options);a.p(t),this.T(o),this._$AH=a}}_$AC(e){let t=Se.get(e.strings);return t===void 0&&Se.set(e.strings,t=new U(e)),t}k(e){ne(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,s,r=0;for(let a of e)r===t.length?t.push(s=new i(this.O(T()),this.O(T()),this,this.options)):s=t[r],s._$AI(a),r++;r<t.length&&(this._$AR(s&&s._$AB.nextSibling,r),t.length=r)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let s=ve(e).nextSibling;ve(e).remove(),e=s}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},C=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,s,r,a){this.type=1,this._$AH=l,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=a,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=l}_$AI(e,t=this,s,r){let a=this.strings,o=!1;if(a===void 0)e=E(this,e,t,0),o=!M(e)||e!==this._$AH&&e!==S,o&&(this._$AH=e);else{let c=e,n,u;for(e=a[0],n=0;n<a.length-1;n++)u=E(this,c[s+n],t,n),u===S&&(u=this._$AH[n]),o||=!M(u)||u!==this._$AH[n],u===l?e=l:e!==l&&(e+=(u??"")+a[n+1]),this._$AH[n]=u}o&&!r&&this.j(e)}j(e){e===l?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},se=class extends C{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===l?void 0:e}},re=class extends C{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==l)}},ie=class extends C{constructor(e,t,s,r,a){super(e,t,s,r,a),this.type=5}_$AI(e,t=this){if((e=E(this,e,t,0)??l)===S)return;let s=this._$AH,r=e===l&&s!==l||e.capture!==s.capture||e.once!==s.once||e.passive!==s.passive,a=e!==l&&(s===l||r);r&&this.element.removeEventListener(this.name,this,s),a&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},ae=class{constructor(e,t,s){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(e){E(this,e)}};var Ve=oe.litHtmlPolyfillSupport;Ve?.(U,O),(oe.litHtmlVersions??=[]).push("3.3.3");var Pe=(i,e,t)=>{let s=t?.renderBefore??e,r=s._$litPart$;if(r===void 0){let a=t?.renderBefore??null;s._$litPart$=r=new O(e.insertBefore(T(),a),a,void 0,t??{})}return r._$AI(i),r};var le=globalThis,f=class extends v{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Pe(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return S}};f._$litElement$=!0,f.finalized=!0,le.litElementHydrateSupport?.({LitElement:f});var Ke=le.litElementPolyfillSupport;Ke?.({LitElement:f});(le.litElementVersions??=[]).push("4.2.2");var K=$`
  :host {
    --kr-hoja: var(--kr-color-accion, #2f7d4f);
    --kr-hoja-suave: var(--kr-color-accion-suave, rgba(47, 125, 79, 0.14));
    --kr-sol: var(--kr-color-pendiente, #e2a814);
    --kr-sol-suave: var(--kr-color-pendiente-suave, rgba(226, 168, 20, 0.16));
    --kr-error: var(--error-color, #b3261e);
    --kr-texto: var(--primary-text-color, #1f2d24);
    --kr-texto-suave: var(--secondary-text-color, #4c5e52);
    --kr-linea: var(--divider-color, #e1ebdf);
    --kr-fondo-tarea: var(--secondary-background-color, #f5f9f4);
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
`;var Fe="kids_rewards";function Je(i,e){let t=i.entities?.[e];return t===void 0||t.platform===Fe}var g=i=>typeof i=="string"&&i!==""?i:null,I=i=>i==null||i===""||isNaN(Number(i))?null:Number(i);function z(i){let e=new Map,t=[],s=[];for(let[r,a]of Object.entries(i.states)){if(!r.startsWith("sensor.")||!Je(i,r))continue;let o=a.attributes,c=g(o.hijo_id);c!==null&&(Array.isArray(o.tareas)?e.set(c,{id:c,entity_id:r,nombre:g(o.nombre)??g(o.friendly_name)??"",avatar:g(o.avatar),pin_activo:o.pin_activo===!0,orden:I(o.orden)??0,dia:g(o.dia),tareas:o.tareas.map(n=>({asignacion_id:String(n.asignacion_id),nombre:String(n.nombre),pictograma:g(n.pictograma),valor:I(n.valor),estado:n.estado==="aprobado"||n.estado==="pendiente"?n.estado:null})),saldos:[],rachas:[]}):g(o.metrica_id)!==null&&a.state!=="unavailable"?t.push([c,{entity_id:r,nombre:g(o.nombre)??"",valor:I(a.state)??0,unidad:g(o.unit_of_measurement),clase:g(o.clase)??""}]):g(o.regla_id)!==null&&a.state!=="unavailable"&&s.push([c,{entity_id:r,nombre:g(o.nombre)??"",tipo:g(o.tipo)??"racha",longitud:I(a.state)??0,umbral:I(o.umbral)}]))}for(let[r,a]of t)e.get(r)?.saldos.push(a);for(let[r,a]of s)e.get(r)?.rachas.push(a);return[...e.values()].sort((r,a)=>r.orden-a.orden||r.nombre.localeCompare(a.nombre))}function F(i,e){if(!Array.isArray(e)||e.length===0)return i;let t=e.map(s=>String(s).toLocaleLowerCase());return i.filter(s=>t.includes(s.id.toLocaleLowerCase())||t.includes(s.nombre.toLocaleLowerCase()))}function J(i){return i.rachas.filter(t=>t.tipo==="racha").reduce((t,s)=>t===null||s.longitud>t.longitud?s:t,null)}function L(i){let e=i.avatar;return e!==null&&[...e].length<=2?e:(i.nombre[0]??"?").toLocaleUpperCase()}var de="kids-rewards:pin:",Z=class{constructor(e,t,s){this.hass=e;this.almacen=t;this.panel=s}recordado(e){try{return this.almacen?.getItem(de+e)??null}catch{return null}}async marcar(e,t,s){let r={hijo_id:e.id,asignacion_id:t};if(s!==void 0)r.pin=s.pin,s.recordar&&(r.recordar_pin=!0,r.descripcion_dispositivo=this.panel);else if(e.pin_activo){let a=this.recordado(e.id);if(a===null)return{ok:!1,codigo:"pin_necesario",detalle:""};r.pin_recordado=a}try{let o=(await this.hass.connection.sendMessagePromise({type:"call_service",domain:"kids_rewards",service:"marcar_tarea",service_data:r,return_response:!0})).response??{};return typeof o.pin_recordado=="string"&&this.guardar(e.id,o.pin_recordado),{ok:!0,estado:String(o.estado??"")}}catch(a){let o=a,c=o.translation_placeholders?.codigo??/\((\w+)\)\s*$/.exec(o.message??"")?.[1]??o.code??"error";if(c==="pin_recordado_invalido")return this.olvidar(e.id),{ok:!1,codigo:"pin_necesario",detalle:""};let n=o.translation_placeholders?.detalle??o.message??"";return{ok:!1,codigo:c,detalle:n}}}guardar(e,t){try{this.almacen?.setItem(de+e,t)}catch{}}olvidar(e){try{this.almacen?.removeItem(de+e)}catch{}}};function He(){try{return window.localStorage}catch{return null}}var Ze={tareas_hoy:"Tareas de hoy",marcar:"Marcar",hecha:"Hecha",pendiente:"Pendiente de verificar",sin_tareas:"Hoy no tiene tareas",sin_hijos:"No hay hijos: configura la integraci\xF3n Kids Rewards.",de_hoy:"{hechas} de {total} hoy",dias:"{n} d\xEDas",pin_de:"PIN de {nombre}",recordar:"Recordar en este panel",cancelar:"Cancelar",borrar:"Borrar",error:"No se ha podido marcar",hijo_no_encontrado:"No se encuentra a {hijo}.",titulo:"T\xEDtulo",hijos:"Hijos (vac\xEDo: todos)",hijo:"Hijo",mostrar_saldos:"Mostrar saldos",mostrar_rachas:"Mostrar rachas",pictogramas:"Tama\xF1o de los pictogramas",panel:"Nombre de este panel (para recordar el PIN)"},Ge={tareas_hoy:"Today's chores",marcar:"Done",hecha:"Done",pendiente:"Waiting for a parent",sin_tareas:"No chores today",sin_hijos:"No children found: set up the Kids Rewards integration.",de_hoy:"{hechas} of {total} today",dias:"{n} days",pin_de:"{nombre}'s PIN",recordar:"Remember on this panel",cancelar:"Cancel",borrar:"Delete",error:"Could not mark the chore",hijo_no_encontrado:"{hijo} not found.",titulo:"Title",hijos:"Children (empty: all)",hijo:"Child",mostrar_saldos:"Show balances",mostrar_rachas:"Show streaks",pictogramas:"Pictogram size",panel:"Name of this panel (to remember the PIN)"};function Re(i){return(i?.locale?.language??i?.language??"es").startsWith("es")?"es":"en"}function p(i,e,t={}){return(Re(i)==="es"?Ze:Ge)[e].replace(/\{(\w+)\}/g,(r,a)=>String(t[a]??""))}function Ne(i,e){if(e===null)return"";let t=new Date(`${e}T12:00:00Z`);return new Intl.DateTimeFormat(Re(i),{weekday:"long",day:"numeric",timeZone:"UTC"}).format(t)}function he(i){return i.clase==="puntos"?`\u2605 ${i.valor}`:`${i.valor}${i.unidad?` ${i.unidad}`:""}`}var k=class extends f{constructor(){super(...arguments);this._config={type:"custom:kids-rewards-panel-card"};this._ocupadas=new Set;this._errores=new Map;this._pin=null;this._ocupadoPin=!1}static getStubConfig(){return{type:"custom:kids-rewards-panel-card",mostrar_saldos:!0,mostrar_rachas:!0}}static getConfigForm(){return{schema:[{name:"titulo",selector:{text:{}}},{name:"hijos",selector:{text:{multiple:!0}}},{name:"mostrar_saldos",selector:{boolean:{}}},{name:"mostrar_rachas",selector:{boolean:{}}},{name:"pictogramas",selector:{select:{options:["normal","grande"],mode:"dropdown"}}},{name:"panel",selector:{text:{}}}],computeLabel:t=>p(void 0,t.name)}}setConfig(t){this._config={mostrar_saldos:!0,mostrar_rachas:!0,pictogramas:"normal",...t}}getCardSize(){return 6}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}get marcador(){return new Z(this.hass,He(),this._config.panel||"Panel de Home Assistant")}async marcar(t,s,r){let a=`${t.id}|${s.asignacion_id}`;this._ocupadas=new Set(this._ocupadas).add(a),this._errores.delete(t.id),r!==void 0&&(this._ocupadoPin=!0);try{let o=await this.marcador.marcar(t,s.asignacion_id,r);if(o.ok){this._pin=null;return}if(o.codigo==="pin_necesario"||r!==void 0&&o.codigo.startsWith("pin_")){this._pin={hijo:t,asignacionId:s.asignacion_id,mensaje:r!==void 0?o.detalle:""},this.renderRoot.querySelector("kr-teclado-pin")?.reiniciar();return}this._pin=null,this._errores=new Map(this._errores).set(t.id,o.detalle||p(this.hass,"error"))}finally{this._ocupadoPin=!1;let o=new Set(this._ocupadas);o.delete(a),this._ocupadas=o}}conPin(t){let s=this._pin;if(s===null)return;let r=s.hijo.tareas.find(a=>a.asignacion_id===s.asignacionId);r!==void 0&&this.marcar(s.hijo,r,t.detail)}render(){if(this.hass===void 0)return l;let t=F(z(this.hass),this._config.hijos),s=t.find(r=>r.dia!==null)?.dia??null;return h`
      <ha-card>
        <div class="cabecera">
          <span class="titulo">${this._config.titulo||p(this.hass,"tareas_hoy")}</span>
          <span class="dia">${Ne(this.hass,s)}</span>
        </div>
        ${t.length===0?h`<p class="vacio">${p(this.hass,"sin_hijos")}</p>`:h`<div class="columnas">${t.map(r=>this.columna(r))}</div>`}
        ${this._pin!==null?h`<kr-teclado-pin
              .hass=${this.hass}
              .nombre=${this._pin.hijo.nombre}
              .avatar=${L(this._pin.hijo)}
              .mensaje=${this._pin.mensaje}
              .ocupado=${this._ocupadoPin}
              @pin=${this.conPin}
              @cancelar=${()=>this._pin=null}
            ></kr-teclado-pin>`:l}
      </ha-card>
    `}columna(t){let s=this._config.mostrar_rachas?J(t):null,r=this._config.mostrar_saldos?t.saldos.map(he):[],a=this._errores.get(t.id);return h`
      <section class="columna">
        <div class="hijo">
          <span class="avatar">${L(t)}</span>
          <div>
            <div class="nombre">${t.nombre}</div>
            <div class="resumen">${[...r,...s?[`\u{1F525} ${s.longitud}`]:[]].join(" \xB7 ")}</div>
          </div>
        </div>
        ${t.tareas.length===0?h`<p class="vacio">${p(this.hass,"sin_tareas")}</p>`:l}
        ${t.tareas.map(o=>this.fila(t,o))}
        ${a?h`<p class="error" role="alert">${a}</p>`:l}
      </section>
    `}fila(t,s){let r=this._ocupadas.has(`${t.id}|${s.asignacion_id}`);return h`
      <div class="tarea ${s.estado??""} ${this._config.pictogramas==="grande"?"grande":""}">
        <span class="picto" aria-hidden="true">${s.pictograma??"\u2022"}</span>
        <span class="nombre-tarea">${s.nombre}</span>
        ${s.estado==="aprobado"?h`<span class="marca hecha" title=${p(this.hass,"hecha")} aria-label=${p(this.hass,"hecha")}>✓</span>`:s.estado==="pendiente"?h`<span class="marca pendiente" title=${p(this.hass,"pendiente")} aria-label=${p(this.hass,"pendiente")}>⏳</span>`:h`<button class="marcar" ?disabled=${r} @click=${()=>this.marcar(t,s)}>
                ${r?"\u2026":p(this.hass,"marcar")}
              </button>`}
      </div>
    `}};k.properties={hass:{attribute:!1},_config:{state:!0},_ocupadas:{state:!0},_errores:{state:!0},_pin:{state:!0}},k.styles=[K,$`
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
      }
      .hijo {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 4px;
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
      .nombre-tarea {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .marca {
        width: 40px;
        text-align: center;
        font-size: 20px;
        font-weight: 700;
      }
      .marca.hecha {
        color: var(--kr-hoja);
      }
      .marcar {
        min-height: 40px;
        min-width: 84px;
        padding: 0 14px;
        border: none;
        border-radius: 999px;
        background: var(--kr-hoja);
        color: #fff;
        font-size: 15px;
        font-weight: 700;
        cursor: pointer;
      }
      .marcar:disabled {
        opacity: 0.6;
        cursor: default;
      }
      .vacio {
        color: var(--kr-texto-suave);
        margin: 4px 0;
      }
    `];var j=class extends f{constructor(){super(...arguments);this._config={type:"custom:kids-rewards-hijo-card"}}static getStubConfig(t){return{type:"custom:kids-rewards-hijo-card",hijo:z(t)[0]?.nombre??""}}static getConfigForm(){return{schema:[{name:"hijo",required:!0,selector:{text:{}}}],computeLabel:()=>p(void 0,"hijo")}}setConfig(t){this._config=t}getCardSize(){return 2}render(){if(this.hass===void 0)return l;let t=F(z(this.hass),[this._config.hijo??""])[0];if(t===void 0)return h`<ha-card><p class="error">${p(this.hass,"hijo_no_encontrado",{hijo:this._config.hijo??""})}</p></ha-card>`;let s=t.tareas.filter(c=>c.estado!==null).length,r=t.tareas.length,a=J(t),o=[...t.saldos.map(he),...a?[`\u{1F525} ${a.longitud}`]:[]].join(" \xB7 ");return h`
      <ha-card>
        <div class="fila">
          <span class="avatar grande">${L(t)}</span>
          <div class="datos">
            <div class="nombre">${t.nombre}</div>
            <div class="resumen">${o}</div>
          </div>
        </div>
        ${r>0?h`<div class="barra" role="progressbar" aria-valuemin="0" aria-valuemax=${r} aria-valuenow=${s}>
                <span style="width:${Math.round(s/r*100)}%"></span>
              </div>
              <div class="resumen">${p(this.hass,"de_hoy",{hechas:s,total:r})}</div>`:h`<div class="resumen">${p(this.hass,"sin_tareas")}</div>`}
      </ha-card>
    `}};j.properties={hass:{attribute:!1},_config:{state:!0}},j.styles=[K,$`
      ha-card {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .fila {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .nombre {
        font-size: 20px;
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
    `];var P=class extends f{constructor(){super(...arguments);this.nombre="";this.avatar="";this.mensaje="";this.ocupado=!1;this._pin="";this._recordar=!0}reiniciar(){this._pin=""}pulsar(t){if(!this.ocupado){if(t==="\u232B"){this._pin=this._pin.slice(0,-1);return}this._pin.length>=4||(this._pin+=t,this._pin.length===4&&this.dispatchEvent(new CustomEvent("pin",{detail:{pin:this._pin,recordar:this._recordar}})))}}render(){let t=["1","2","3","4","5","6","7","8","9","","0","\u232B"];return h`
      <div class="caja" role="dialog" aria-modal="true" aria-label=${p(this.hass,"pin_de",{nombre:this.nombre})}>
        <div class="cabecera">
          <span class="avatar">${this.avatar}</span>
          <span class="titulo">${p(this.hass,"pin_de",{nombre:this.nombre})}</span>
        </div>
        <div class="puntos" aria-hidden="true">
          ${[0,1,2,3].map(s=>h`<i class=${s<this._pin.length?"on":""}></i>`)}
        </div>
        <div class="teclas">
          ${t.map(s=>s===""?h`<span></span>`:h`<button
                  class="tecla"
                  ?disabled=${this.ocupado}
                  aria-label=${s==="\u232B"?p(this.hass,"borrar"):s}
                  @click=${()=>this.pulsar(s)}
                >
                  ${s}
                </button>`)}
        </div>
        <label class="recordar">
          <input type="checkbox" .checked=${this._recordar} @change=${s=>this._recordar=s.target.checked} />
          ${p(this.hass,"recordar")}
        </label>
        ${this.mensaje?h`<p class="mensaje" role="alert">${this.mensaje}</p>`:l}
        <button class="cancelar" @click=${()=>this.dispatchEvent(new CustomEvent("cancelar"))}>${p(this.hass,"cancelar")}</button>
      </div>
    `}};P.properties={hass:{attribute:!1},nombre:{type:String},avatar:{type:String},mensaje:{type:String},ocupado:{type:Boolean},_pin:{state:!0},_recordar:{state:!0}},P.styles=$`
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
  `;var pe=(i,e)=>{customElements.get(i)||customElements.define(i,e)};pe("kr-teclado-pin",P);pe("kids-rewards-panel-card",k);pe("kids-rewards-hijo-card",j);var G=window;G.customCards=G.customCards??[];for(let i of[{type:"kids-rewards-panel-card",name:"Kids Rewards: panel familiar",description:"Las tareas de hoy de cada hijo, para marcarlas desde el panel."},{type:"kids-rewards-hijo-card",name:"Kids Rewards: un hijo",description:"Saldos, racha y tareas de hoy de un hijo, en peque\xF1o."}])G.customCards.some(e=>e.type===i.type)||G.customCards.push({...i,preview:!0});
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
