var b=Object.defineProperty,f=Object.defineProperties;var y=Object.getOwnPropertyDescriptors;var l=Object.getOwnPropertySymbols;var v=Object.prototype.hasOwnProperty,$=Object.prototype.propertyIsEnumerable;var d=(t,s,e)=>s in t?b(t,s,{enumerable:!0,configurable:!0,writable:!0,value:e}):t[s]=e,u=(t,s)=>{for(var e in s||(s={}))v.call(s,e)&&d(t,e,s[e]);if(l)for(var e of l(s))$.call(s,e)&&d(t,e,s[e]);return t},g=(t,s)=>f(t,y(s));import{$ as n,j as h,g as x,s as w,r as L,b as j,f as i,m,n as k}from"./ui.js";/* empty css   *//* empty css        */const T=8,a={products:[],categories:[],category:"all",query:"",sort:"popular"},C={popular:(t,s)=>s.sold-t.sold,revenue:(t,s)=>s.revenue-t.revenue,"price-asc":(t,s)=>t.price-s.price,"price-desc":(t,s)=>s.price-t.price,rating:(t,s)=>s.rating-t.rating,stock:(t,s)=>t.stock-s.stock};function E(t){const s=Math.floor(t),e=t-s>=.5;return Array.from({length:5},(r,c)=>`<i class="bi bi-star${c<s?"-fill":c===s&&e?"-half":""}"></i>`).join("")}function q(t){return t===0?'<span class="badge text-bg-danger">Out of stock</span>':t<=T?`<span class="badge text-bg-warning">Low · ${t} left</span>`:`<span class="badge bg-light-success">In stock · ${t}</span>`}function p(){const t=a.products.reduce((e,r)=>g(u({},e),{[r.category]:(e[r.category]||0)+1}),{}),s=[{id:"all",name:"All",icon:"grid"},...a.categories];n("#category-filter").innerHTML=s.map(e=>{const r=a.category===e.id;return`<button type="button" class="btn btn-sm ${r?"btn-primary":"btn-light-primary"}" data-category="${e.id}" aria-pressed="${r}">
            <i class="bi bi-${e.icon} me-1"></i>${i(e.name)}
            <span class="badge ${r?"bg-white text-primary":"bg-primary"} ms-1">${e.id==="all"?a.products.length:t[e.id]||0}</span>
        </button>`}).join("")}function o(){const t=a.query.trim().toLowerCase(),s=a.products.filter(e=>a.category==="all"||e.category===a.category).filter(e=>!t||e.name.toLowerCase().includes(t)||e.sku.toLowerCase().includes(t)).sort(C[a.sort]);n("#product-count").textContent=`${s.length} of ${a.products.length} products`,n("#product-grid").innerHTML=s.length?s.map(e=>`
            <div class="col-12 col-sm-6 col-lg-4 col-xxl-3">
                <article class="card product-card mb-0">
                    <div class="card-body d-flex flex-column">
                        <div class="product-thumb mb-3" aria-hidden="true"><i class="bi bi-${e.icon}"></i></div>
                        <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
                            <small class="text-muted">${i(e.categoryName)}</small>
                            <small class="text-muted">${i(e.sku)}</small>
                        </div>
                        <h5 class="product-name">${i(e.name)}</h5>
                        <div class="rating mb-2" aria-label="Rated ${e.rating} out of 5">${E(e.rating)}
                            <span class="text-muted ms-1">${e.rating.toFixed(1)}</span></div>
                        <div class="d-flex justify-content-between align-items-center mt-auto">
                            <span class="fs-5 fw-bold text-body-emphasis">${m(e.price)}</span>
                            ${q(e.stock)}
                        </div>
                        <hr class="my-2">
                        <div class="d-flex justify-content-between small text-muted">
                            <span><i class="bi bi-bag me-1"></i>${k(e.sold)} sold</span>
                            <span>${m(e.revenue,0)} revenue</span>
                        </div>
                    </div>
                </article>
            </div>`).join(""):'<div class="col-12"><div class="card"><div class="empty-state"><i class="bi bi-search"></i>No products match your filters.</div></div></div>'}function M(){n("#category-filter").addEventListener("click",t=>{const s=t.target.closest("[data-category]");s&&(a.category=s.dataset.category,p(),o())}),n("#product-search").addEventListener("input",h(t=>{a.query=t.target.value,o()},200)),n("#product-sort").addEventListener("change",t=>{a.sort=t.target.value,o()})}async function O(){try{const t=await x();w(t.store),L(t),a.products=t.products,a.categories=t.categories,p(),o()}catch(t){j(n("#products-page"),t,()=>window.location.reload())}}M();O();
