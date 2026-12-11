import{$ as n,a as b,o as f,g as w,s as x,r as y,b as $,m as c,p as u,n as m,t as k,c as h,d as C,e as g,f as l,h as L,i as T}from"./ui.js";/* empty css   *//* empty css        */const M=8,i={revenue:null,categories:null},d={data:null,range:12};function O({monthlySales:a}){const[e,s]=a.slice(-2),t=o=>o.revenue/o.orders,r=[{label:"Revenue this month",value:c(s.revenue,0),change:u(s.revenue,e.revenue),icon:"bi-cash-stack",color:"teal"},{label:"Orders",value:m(s.orders),change:u(s.orders,e.orders),icon:"bi-bag-check",color:"blue"},{label:"New customers",value:m(s.newCustomers),change:u(s.newCustomers,e.newCustomers),icon:"bi-person-plus",color:"purple"},{label:"Avg. order value",value:c(t(s)),change:u(t(s),t(e)),icon:"bi-receipt",color:"amber"}];n("#kpi-row").innerHTML=r.map(o=>`
        <div class="col-6 col-xl-3">
            <div class="card kpi-card">
                <div class="card-body d-flex flex-column flex-md-row align-items-md-center gap-3">
                    <div class="stats-icon ${o.color}"><i class="bi ${o.icon} d-flex"></i></div>
                    <div class="min-w-0">
                        <h6 class="text-muted kpi-label">${o.label}</h6>
                        <div class="kpi-value">${o.value}</div>
                        ${k(o.change)}
                    </div>
                </div>
            </div>
        </div>`).join("")}function p(){var s;const a=h(),e=d.data.monthlySales.slice(-d.range);(s=i.revenue)==null||s.destroy(),n("#chart-revenue").innerHTML="",i.revenue=new ApexCharts(n("#chart-revenue"),{chart:{height:320,type:"line",toolbar:{show:!1},foreColor:a.text,background:"transparent",fontFamily:"inherit"},theme:{mode:a.mode},colors:[a.palette[0],a.palette[1]],series:[{name:"Revenue",type:"area",data:e.map(t=>t.revenue)},{name:"Orders",type:"column",data:e.map(t=>t.orders)}],stroke:{width:[3,0],curve:"smooth"},fill:{type:"solid",opacity:[.2,.9]},plotOptions:{bar:{columnWidth:"35%",borderRadius:4}},dataLabels:{enabled:!1},grid:{borderColor:a.grid,strokeDashArray:4},xaxis:{categories:e.map(t=>C(t.month)),axisBorder:{show:!1},axisTicks:{show:!1}},yaxis:[{title:{text:"Revenue"},labels:{formatter:g}},{opposite:!0,title:{text:"Orders"},labels:{formatter:t=>m(Math.round(t))}}],tooltip:{shared:!0,intersect:!1,y:{formatter:(t,{seriesIndex:r})=>r===0?c(t,0):`${m(t)} orders`}},legend:{position:"top",horizontalAlign:"right"}}),i.revenue.render()}function v(){var s;const a=h(),e=[...d.data.salesByCategory].sort((t,r)=>r.revenue-t.revenue);(s=i.categories)==null||s.destroy(),n("#chart-categories").innerHTML="",i.categories=new ApexCharts(n("#chart-categories"),{chart:{type:"donut",height:320,foreColor:a.text,background:"transparent",fontFamily:"inherit"},theme:{mode:a.mode},colors:a.palette,series:e.map(t=>t.revenue),labels:e.map(t=>t.name),stroke:{width:2,colors:[getComputedStyle(document.body).backgroundColor]},dataLabels:{enabled:!1},legend:{position:"bottom"},tooltip:{y:{formatter:t=>c(t,0)}},plotOptions:{pie:{donut:{size:"68%",labels:{show:!0,total:{show:!0,label:"Total",formatter:t=>g(t.globals.seriesTotals.reduce((r,o)=>r+o,0))}}}}}}),i.categories.render()}function A({products:a}){var t;const e=[...a].sort((r,o)=>o.revenue-r.revenue).slice(0,5),s=((t=e[0])==null?void 0:t.revenue)||1;n("#top-products").innerHTML=e.map(r=>`
        <div class="mb-3">
            <div class="d-flex justify-content-between small mb-1">
                <span class="fw-bold text-body-emphasis text-truncate me-2"><i class="bi bi-${r.icon} me-1 text-primary"></i>${l(r.name)}</span>
                <span class="text-nowrap">${c(r.revenue,0)}</span>
            </div>
            <div class="progress progress-sm" role="progressbar" aria-label="${l(r.name)} revenue"
                aria-valuenow="${Math.round(r.revenue/s*100)}" aria-valuemin="0" aria-valuemax="100">
                <div class="progress-bar" style="width:${r.revenue/s*100}%"></div>
            </div>
        </div>`).join("")}function H({products:a}){const e=a.filter(r=>r.stock<=M).sort((r,o)=>r.stock-o.stock),s=e.slice(0,5),t=e.length-s.length;n("#low-stock").innerHTML=e.length?s.map(r=>`
            <li class="list-group-item d-flex justify-content-between align-items-center px-0">
                <span class="text-truncate me-2">
                    <span class="d-block fw-bold text-body-emphasis text-truncate">${l(r.name)}</span>
                    <small class="text-muted">${l(r.sku)}</small>
                </span>
                ${r.stock===0?'<span class="badge text-bg-danger">Out of stock</span>':`<span class="badge text-bg-warning">${r.stock} left</span>`}
            </li>`).join("")+(t>0?`<li class="list-group-item px-0 small"><a href="products.html">+ ${t} more low-stock products</a></li>`:""):'<li class="list-group-item empty-state"><i class="bi bi-check2-circle"></i>All products are well stocked.</li>'}function R({orders:a}){n("#recent-orders").innerHTML=a.slice(0,6).map(e=>`
        <tr>
            <td><a href="orders.html#${encodeURIComponent(e.id)}" class="fw-bold">#${l(e.id)}</a></td>
            <td>
                <div class="d-flex align-items-center gap-2">
                    <div class="avatar avatar-xs"><img src="${l(e.customer.avatar)}" alt=""></div>
                    <span class="text-nowrap">${l(e.customer.name)}</span>
                </div>
            </td>
            <td class="d-none d-md-table-cell text-nowrap">${L(e.date)}</td>
            <td class="text-end text-nowrap">${c(e.total)}</td>
            <td>${T(e.status)}</td>
        </tr>`).join("")}function j(){n("#range-buttons").addEventListener("click",a=>{const e=a.target.closest("[data-range]");e&&(d.range=Number(e.dataset.range),b("[data-range]").forEach(s=>{s.classList.toggle("active",s===e),s.setAttribute("aria-pressed",String(s===e))}),p())}),f(()=>{d.data&&(p(),v())})}async function S(){try{const a=await w();d.data=a,x(a.store),y(a),O(a),p(),v(),A(a),H(a),R(a)}catch(a){$(n("#dashboard"),a,()=>window.location.reload())}}j();S();
