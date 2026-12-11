var C=Object.defineProperty,T=Object.defineProperties;var j=Object.getOwnPropertyDescriptors;var w=Object.getOwnPropertySymbols;var R=Object.prototype.hasOwnProperty,k=Object.prototype.propertyIsEnumerable;var f=(t,e,s)=>e in t?C(t,e,{enumerable:!0,configurable:!0,writable:!0,value:s}):t[e]=s,y=(t,e)=>{for(var s in e||(e={}))R.call(e,s)&&f(t,s,e[s]);if(w)for(var s of w(e))k.call(e,s)&&f(t,s,e[s]);return t},x=(t,e)=>T(t,j(e));import{$ as n,j as M,g as D,s as P,r as U,O as p,b as H,f as i,h as S,m as u,i as L,a as I,u as q,k as g}from"./ui.js";/* empty css   *//* empty css        */const r={orders:[],query:"",status:new URLSearchParams(window.location.search).get("status")||"all",sortKey:"date",sortDir:"desc",page:1,pageSize:10};let c=null;const z={id:t=>t.id,customer:t=>t.customer.name,date:t=>t.date,items:t=>t.itemCount,total:t=>t.total,status:t=>t.status};function O(){const t=r.query.trim().toLowerCase(),e=z[r.sortKey],s=r.sortDir==="asc"?1:-1;return r.orders.filter(o=>r.status==="all"||o.status===r.status).filter(o=>!t||[o.id,o.customer.name,o.customer.email,o.customer.city].some(d=>d==null?void 0:d.toLowerCase().includes(t))).sort((o,d)=>{const a=e(o),l=e(d);return(typeof a=="number"?a-l:String(a).localeCompare(String(l)))*s})}function N(t,e){const o=[...new Set([1,e,t-1,t,t+1])].filter(d=>d>=1&&d<=e).sort((d,a)=>d-a);return o.flatMap((d,a)=>a&&d-o[a-1]>1?["…",d]:[d])}function K(){const t=r.orders.reduce((s,o)=>x(y({},s),{[o.status]:(s[o.status]||0)+1}),{}),e=[["all","All orders",r.orders.length],...Object.entries(p).map(([s,o])=>[s,o.label,t[s]||0])];n("#status-pills").innerHTML=e.map(([s,o,d])=>`
        <li class="nav-item">
            <button type="button" class="nav-link ${r.status===s?"active":""}" data-status="${s}"
                aria-pressed="${r.status===s}">
                ${o} <span class="badge ${r.status===s?"bg-white text-primary":"bg-light-secondary"} ms-1">${d}</span>
            </button>
        </li>`).join("")}function m(){const t=O(),e=Math.max(1,Math.ceil(t.length/r.pageSize));r.page=Math.min(r.page,e);const s=(r.page-1)*r.pageSize,o=t.slice(s,s+r.pageSize);n("#orders-tbody").innerHTML=o.length?o.map(a=>`
            <tr data-order="${i(a.id)}">
                <td class="fw-bold text-nowrap">#${i(a.id)}</td>
                <td>
                    <div class="d-flex align-items-center gap-2">
                        <div class="avatar avatar-xs d-none d-sm-inline-flex"><img src="${i(a.customer.avatar)}" alt=""></div>
                        <div class="lh-sm">
                            <span class="d-block text-nowrap">${i(a.customer.name)}</span>
                            <small class="text-muted">${i(a.customer.city)}</small>
                        </div>
                    </div>
                </td>
                <td class="text-nowrap">${S(a.date)}</td>
                <td class="d-none d-lg-table-cell">${a.itemCount}</td>
                <td class="text-end text-nowrap">${u(a.total)}</td>
                <td>${L(a.status)}</td>
                <td class="text-end">
                    <button type="button" class="btn btn-sm btn-light-primary" data-view="${i(a.id)}" aria-label="View order ${i(a.id)}">
                        <i class="bi bi-eye"></i>
                    </button>
                </td>
            </tr>`).join(""):'<tr><td colspan="7"><div class="empty-state"><i class="bi bi-inbox"></i>No orders match your filters.</div></td></tr>',n("#orders-summary").textContent=t.length?`Showing ${s+1}–${s+o.length} of ${t.length} orders`:"";const d=(a,l,{disabled:E=!1,active:v=!1,aria:$=""}={})=>`
        <li class="page-item ${E?"disabled":""} ${v?"active":""}">
            ${a==="…"?'<span class="page-link">…</span>':`<button type="button" class="page-link" data-page="${l}" ${$?`aria-label="${$}"`:""} ${v?'aria-current="page"':""}>${a}</button>`}
        </li>`;n("#orders-pagination").innerHTML=e>1?[d('<i class="bi bi-chevron-left"></i>',r.page-1,{disabled:r.page===1,aria:"Previous page"}),...N(r.page,e).map(a=>d(a,a,{active:a===r.page})),d('<i class="bi bi-chevron-right"></i>',r.page+1,{disabled:r.page===e,aria:"Next page"})].join(""):"",I(".th-sort").forEach(a=>{const l=a.dataset.sort===r.sortKey;a.classList.toggle("active",l),a.querySelector(".bi").className=`bi bi-${l?r.sortDir==="asc"?"sort-up":"sort-down":"arrow-down-up"}`,a.closest("th").setAttribute("aria-sort",l?r.sortDir==="asc"?"ascending":"descending":"none")})}function b(){K(),m()}function h(t){const e=r.orders.find(s=>s.id===t);e&&(c=e,n("#order-modal-title").innerHTML=`Order #${i(e.id)} ${L(e.status)}`,n("#order-modal-body").innerHTML=`
        <div class="row g-3 mb-3">
            <div class="col-sm-6">
                <h6 class="text-muted small text-uppercase mb-2">Customer</h6>
                <div class="d-flex align-items-center gap-2">
                    <div class="avatar avatar-md"><img src="${i(e.customer.avatar)}" alt=""></div>
                    <div class="lh-sm">
                        <div class="fw-bold">${i(e.customer.name)}</div>
                        <small class="text-muted">${i(e.customer.email)} · ${i(e.customer.city)}</small>
                    </div>
                </div>
            </div>
            <div class="col-6 col-sm-3">
                <h6 class="text-muted small text-uppercase mb-2">Placed</h6>${S(e.date)}
            </div>
            <div class="col-6 col-sm-3">
                <h6 class="text-muted small text-uppercase mb-2">Payment</h6>${i(e.payment)}
            </div>
        </div>
        <div class="table-responsive">
            <table class="table table-sm align-middle mb-0">
                <thead><tr><th>Product</th><th class="text-end">Price</th><th class="text-end">Qty</th><th class="text-end">Total</th></tr></thead>
                <tbody>
                    ${e.lines.map(s=>`
                        <tr>
                            <td><span class="fw-bold">${i(s.product.name)}</span><br><small class="text-muted">${i(s.product.sku)}</small></td>
                            <td class="text-end">${u(s.product.price)}</td>
                            <td class="text-end">${s.qty}</td>
                            <td class="text-end">${u(s.total)}</td>
                        </tr>`).join("")}
                </tbody>
                <tfoot>
                    <tr><td colspan="3" class="text-end text-muted">Subtotal</td><td class="text-end">${u(e.subtotal)}</td></tr>
                    <tr><td colspan="3" class="text-end text-muted">Shipping</td><td class="text-end">${e.shipping?u(e.shipping):"Free"}</td></tr>
                    <tr><td colspan="3" class="text-end fw-bold">Total</td><td class="text-end fw-bold">${u(e.total)}</td></tr>
                </tfoot>
            </table>
        </div>`,n("#order-status-select").innerHTML=Object.entries(p).map(([s,o])=>`<option value="${s}" ${s===e.status?"selected":""}>${o.label}</option>`).join(""),history.replaceState(null,"",`#${encodeURIComponent(e.id)}`),window.bootstrap.Modal.getOrCreateInstance(n("#order-modal")).show())}async function A(){if(!c)return;const t=n("#order-status-select").value;if(t===c.status)return;const e=n("#order-status-save");e.disabled=!0;try{const s=await q(c,t);g(s?`Order #${c.id} updated to ${p[t].label}.`:`Order #${c.id} set to ${p[t].label} (this session only, static JSON is read-only).`),b(),h(c.id)}catch(s){console.error(s),g(`Could not update the order: ${s.message}`,"danger")}finally{e.disabled=!1}}function B(){const t=O(),e=a=>`"${String(a).replace(/"/g,'""')}"`,s=[["Order","Date","Customer","Email","City","Items","Total","Status","Payment"],...t.map(a=>[a.id,a.date,a.customer.name,a.customer.email,a.customer.city,a.itemCount,a.total.toFixed(2),a.status,a.payment])].map(a=>a.map(e).join(",")).join(`\r
`),o=URL.createObjectURL(new Blob([s],{type:"text/csv;charset=utf-8"})),d=Object.assign(document.createElement("a"),{href:o,download:`orders-${r.status}-${new Date().toISOString().slice(0,10)}.csv`});document.body.append(d),d.click(),d.remove(),URL.revokeObjectURL(o),g(`Exported ${t.length} orders.`)}function F(){n("#status-pills").addEventListener("click",t=>{const e=t.target.closest("[data-status]");if(!e)return;r.status=e.dataset.status,r.page=1;const s=new URL(window.location);r.status==="all"?s.searchParams.delete("status"):s.searchParams.set("status",r.status),history.replaceState(null,"",s),b()}),n("#order-search").addEventListener("input",M(t=>{r.query=t.target.value,r.page=1,m()},200)),n("#page-size").addEventListener("change",t=>{r.pageSize=Number(t.target.value),r.page=1,m()}),n("thead").addEventListener("click",t=>{const e=t.target.closest("[data-sort]");if(!e)return;const s=e.dataset.sort;r.sortDir=r.sortKey===s&&r.sortDir==="desc"?"asc":"desc",r.sortKey=s,m()}),n("#orders-pagination").addEventListener("click",t=>{const e=t.target.closest("[data-page]");e&&(r.page=Number(e.dataset.page),m(),n("#orders-page").scrollIntoView({behavior:"smooth",block:"start"}))}),n("#orders-tbody").addEventListener("click",t=>{const e=t.target.closest("[data-order]");e&&h(e.dataset.order)}),n("#export-csv").addEventListener("click",B),n("#order-status-save").addEventListener("click",A),n("#order-modal").addEventListener("hidden.bs.modal",()=>{c=null,history.replaceState(null,"",window.location.pathname+window.location.search)})}async function V(){try{const t=await D();P(t.store),U(t),r.orders=t.orders,r.status!=="all"&&!p[r.status]&&(r.status="all"),b();const e=decodeURIComponent(window.location.hash.slice(1));e&&h(e)}catch(t){H(n("#orders-page"),t,()=>window.location.reload())}}F();V();
