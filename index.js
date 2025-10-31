// back tot top

let backToTopBtn = document.querySelector('.back-to-top')

window.onscroll = () => {
    if (document.body.scrollTop > 200 || document.documentElement.scrollTop > 200) {
        backToTopBtn.style.display = 'flex'
    } else {
        backToTopBtn.style.display = 'none'
    }
}

// top nav menu

let menuItems = document.getElementsByClassName('menu-item')

Array.from(menuItems).forEach((item, index) => {
    item.onclick = (e) => {
        let currMenu = document.querySelector('.menu-item.active')
        currMenu.classList.remove('active')
        item.classList.add('active')
    }
})

// food category

let foodMenuList = document.querySelector('.food-item-wrap')

let foodCategory = document.querySelector('.food-category')

let categories = foodCategory.querySelectorAll('button')

Array.from(categories).forEach((item, index) => {
    item.onclick = (e) => {
        let currCat = foodCategory.querySelector('button.active')
        currCat.classList.remove('active')
        e.target.classList.add('active')
        foodMenuList.classList ='food-item-wrap '+ e.target.getAttribute('data-food-type')
    }
})

// on scroll animation

let scroll = window.requestAnimationFrame || function(callback) {window.setTimeout(callback, 1000/60)}

let elToShow = document.querySelectorAll('.play-on-scroll')

isElInViewPort = (el) => {
    let rect = el.getBoundingClientRect()

    return (
        (rect.top <= 0 && rect.bottom >= 0)
        ||
        (rect.bottom >= (window.innerHeight || document.documentElement.clientHeight) && rect.top <= (window.innerHeight || document.documentElement.clientHeight))
        ||
        (rect.top >= 0 && rect.bottom <= (window.innerHeight || document.documentElement.clientHeight))
    )
}

loop = () => {
    elToShow.forEach((item, index) => {
        if (isElInViewPort(item)) {
            item.classList.add('start')
        } else {
            item.classList.remove('start')
        }
    })

    scroll(loop)
}

loop()

// mobile nav

let bottomNavItems = document.querySelectorAll('.mb-nav-item')

let bottomMove = document.querySelector('.mb-move-item')

bottomNavItems.forEach((item, index) => {
    item.onclick = (e) => {
        console.log('object')
        let crrItem = document.querySelector('.mb-nav-item.active')
        crrItem.classList.remove('active')
        item.classList.add('active')
        bottomMove.style.left = index * 25 + '%'
    }
})

// CART SYSTEM
const CART_KEY = 'freshfood_cart_v1'
let cart = []
try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || [] } catch(e){ cart = [] }

const navCartBtn = document.querySelector('.nav-cart-btn')
const cartCountEl = document.querySelector('.cart-count')
const cartOverlay = document.querySelector('.cart-overlay')
const cartPanel = document.querySelector('.cart-panel')
const cartItemsContainer = document.querySelector('.cart-items')
const totalAmountEl = document.querySelector('.total-amount')
const closeCartBtn = document.querySelector('.close-cart')
const checkoutBtn = document.querySelector('.checkout-btn')
const clearCartBtn = document.querySelector('.clear-cart-btn')
const qrSection = document.querySelector('.qr-section')
const qrImg = document.querySelector('.qr-img')
const copyUpiBtn = document.querySelector('.copy-upi')
const upiIdEl = document.querySelector('.upi-id')

function saveCart(){
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)) } catch(e){}
    updateCartCount()
    renderCart()
}

function updateCartCount(){
    if(!cartCountEl) return
    const count = cart.reduce((s,i)=>s + (i.qty||0), 0)
    if(count>0){ cartCountEl.style.display = 'inline-block'; cartCountEl.textContent = count } else { cartCountEl.style.display = 'none' }
}

function openCart(){ if(cartOverlay) cartOverlay.style.display = 'block'; if(cartPanel) cartPanel.style.display = 'flex' }
function closeCart(){ if(cartOverlay) cartOverlay.style.display = 'none'; if(cartPanel) cartPanel.style.display = 'none' }

if(navCartBtn){ navCartBtn.addEventListener('click', ()=>{ renderCart(); openCart(); }) }
if(cartOverlay){ cartOverlay.addEventListener('click', closeCart) }
if(closeCartBtn){ closeCartBtn.addEventListener('click', closeCart) }

// Bind cart button handlers after menu render
function bindItemCartButtons(){
    const itemCartBtns = document.querySelectorAll('.food-item .cart-btn')
    itemCartBtns.forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation()
            const wrap = btn.closest('.item-wrap')
            if(!wrap) return
            const id = wrap.dataset.id || null
            const price = parseFloat(wrap.dataset.price) || 0
            const titleEl = wrap.querySelector('h3')
            const title = titleEl ? titleEl.innerText.trim() : 'Item'
            addToCart({ id, title, price })
        })
    })
}

// Fetch menu from backend and render dynamically
async function fetchAndRenderMenu(){
    try{
        const res = await fetch('/api/menu')
        const data = await res.json()
        if(!data || !data.menu) return
        renderMenu(data.menu)
    }catch(err){
        console.error('Failed to fetch menu', err)
    }
}

function renderMenu(menu){
    if(!foodMenuList) return
    // cache menu data for details modal
    window.MENU_DATA = menu
    const html = menu.map(it => {
        const catClass = it.category ? `${it.category}-type` : 'salad-type'
        const image = it.image ? it.image : 'assets/anh-nguyen-kcA-c3f_3FE-unsplash.jpg'
        return `
        <div class="food-item ${catClass}">
            <div class="item-wrap bottom-up play-on-scroll" data-id="${it.id}" data-price="${it.price}">
                <div class="item-img">
                    <div class="img-holder bg-img" style="background-image: url(${image});"></div>
                </div>
                <div class="item-info">
                    <div>
                        <h3>
                            ${it.title}
                        </h3>
                        <span>
                            ${it.price}$
                        </span>
                    </div>
                    <div class="cart-btn">
                        <i class='bx bx-cart-alt'></i>
                    </div>
                </div>
            </div>
        </div>`
    }).join('\n')
    foodMenuList.innerHTML = html

    // update animated items list
    elToShow = document.querySelectorAll('.play-on-scroll')

    // bind buttons for newly-rendered items
    bindItemCartButtons()

    // bind click on item-wrap to open product details
    document.querySelectorAll('.item-wrap').forEach(el => {
        el.addEventListener('click', (e) => {
            // ignore clicks coming from cart-btn inside the card
            if(e.target.closest('.cart-btn')) return
            const id = el.dataset.id
            showProductModal(id)
        })
    })
}

// kick off dynamic menu load
fetchAndRenderMenu()

function addToCart(item){
    const found = cart.find(i => i.title === item.title)
    if(found){ found.qty = (found.qty || 1) + 1 } else { cart.push({ title: item.title, price: item.price, qty: 1 }) }
    saveCart()
    openCart()
}

function renderCart(){
    if(!cartItemsContainer) return
    cartItemsContainer.innerHTML = ''
    if(!cart || cart.length === 0){
        cartItemsContainer.innerHTML = '<p>Your cart is empty.</p>'
        if(totalAmountEl) totalAmountEl.textContent = '$0'
        return
    }

    let total = 0
    cart.forEach((it, idx) => {
        total += (it.price || 0) * (it.qty || 0)
        const div = document.createElement('div')
        div.className = 'cart-item'
        div.innerHTML = `
            <div class="info">
                <strong>${it.title}</strong>
                <div class="small">Price: $${(it.price||0).toFixed(2)}</div>
            </div>
            <div class="qty">
                <button class="dec" data-idx="${idx}">−</button>
                <span>${it.qty}</span>
                <button class="inc" data-idx="${idx}">+</button>
                <button class="remove-btn" data-idx="${idx}">Remove</button>
            </div>
        `
        cartItemsContainer.appendChild(div)
    })

    if(totalAmountEl) totalAmountEl.textContent = `$${total.toFixed(2)}`

    // wire up item controls
    cartItemsContainer.querySelectorAll('.inc').forEach(b => b.addEventListener('click', (e) => {
        const i = +e.target.dataset.idx
        if(cart[i]){ cart[i].qty = (cart[i].qty||1) + 1; saveCart() }
    }))
    cartItemsContainer.querySelectorAll('.dec').forEach(b => b.addEventListener('click', (e) => {
        const i = +e.target.dataset.idx
        if(!cart[i]) return
        if(cart[i].qty > 1){ cart[i].qty -= 1 } else { cart.splice(i,1) }
        saveCart()
    }))
    cartItemsContainer.querySelectorAll('.remove-btn').forEach(b => b.addEventListener('click', (e) => {
        const i = +e.target.dataset.idx
        if(cart[i]){ cart.splice(i,1); saveCart() }
    }))
}

if(checkoutBtn){ checkoutBtn.addEventListener('click', async () => {
    if(!cart || cart.length === 0){ alert('Cart is empty'); return }
    // send order to server
    const total = cart.reduce((s,i)=>s + (i.price||0)*(i.qty||0), 0)
    // generate UPI payment QR
    try{
        const upiId = upiIdEl ? upiIdEl.innerText.trim() : 'abhishekku389@okaxis'
        const upiUri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent('Freshfood')}&am=${total.toFixed(2)}&cu=INR`
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(upiUri)}`
        if(qrImg){ qrImg.src = qrUrl }
        if(qrSection){ qrSection.style.display = 'block' }
    }catch(e){ console.error('QR gen error', e) }
    try{
        const res = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ items: cart, total })
        })
        const data = await res.json()
        if(res.ok && data.ok){
            alert('Order placed! Order ID: ' + (data.orderId || '—') + '\nScan the QR to complete payment.')
            // clear cart locally (order recorded)
            cart = []
            saveCart()
            // keep cart panel open so user can scan QR; do not auto-close
        } else {
            alert('Order failed: ' + (data.message || 'unknown'))
        }
    }catch(err){
        console.error(err)
        alert('Network error while placing order')
    }
}) }

if(clearCartBtn){ clearCartBtn.addEventListener('click', () => {
    if(confirm('Clear cart?')){ cart = []; saveCart() }
}) }

// initial render
updateCartCount()
renderCart()

// PRODUCT DETAILS MODAL
const productModal = document.querySelector('.product-modal')
const pmImage = document.querySelector('.pm-image img')
const pmTitle = document.querySelector('.pm-title')
const pmDesc = document.querySelector('.pm-desc')
const pmIngredients = document.querySelector('.pm-ingredients')
const pmPrice = document.querySelector('.pm-price-val')
const pmQty = document.querySelector('.pm-qty')
const pmAdd = document.querySelector('.pm-add')
const pmClose = document.querySelector('.pm-close')

function showProductModal(id){
    const menu = window.MENU_DATA || []
    const item = menu.find(m => String(m.id) === String(id))
    if(!item) return
    if(pmImage) pmImage.src = item.image || ''
    if(pmTitle) pmTitle.innerText = item.title || ''
    if(pmDesc) pmDesc.innerText = item.description || ''
    if(pmIngredients) pmIngredients.innerText = 'Ingredients: ' + (Array.isArray(item.ingredients)? item.ingredients.join(', '): '')
    if(pmPrice) pmPrice.innerText = `$${(item.price||0).toFixed(2)}`
    if(pmQty) pmQty.value = 1
    productModal.style.display = 'flex'

    // pmAdd click handler
    pmAdd.onclick = () => {
        const qty = parseInt(pmQty.value) || 1
        for(let i=0;i<qty;i++) addToCart({ id: item.id, title: item.title, price: item.price })
        productModal.style.display = 'none'
    }
}

if(pmClose){ pmClose.addEventListener('click', ()=> productModal.style.display = 'none') }
if(productModal){ productModal.querySelector('.pm-backdrop').addEventListener('click', ()=> productModal.style.display = 'none') }

// copy UPI ID handler
if(copyUpiBtn){
    copyUpiBtn.addEventListener('click', async () => {
        const upi = upiIdEl ? upiIdEl.innerText.trim() : 'abhishekku389@okaxis'
        try{
            await navigator.clipboard.writeText(upi)
            copyUpiBtn.textContent = 'Copied'
            setTimeout(()=> copyUpiBtn.textContent = 'Copy UPI ID', 1500)
        }catch(e){
            // fallback
            const ta = document.createElement('textarea')
            ta.value = upi
            document.body.appendChild(ta)
            ta.select()
            document.execCommand('copy')
            document.body.removeChild(ta)
            copyUpiBtn.textContent = 'Copied'
            setTimeout(()=> copyUpiBtn.textContent = 'Copy UPI ID', 1500)
        }
    })
}