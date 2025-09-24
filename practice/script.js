// Products Data
const products = [
    {
        id: 1,
        name: "Portable Luxury Head Shade",
        price: 5500,
        oldPrice: 6200,
        rating: 5,
        images: [
            "pic2.jpg",
            "pic3.jpg",
            "pic4.jpg",
            "pic5.jpg"
        ],
        description: "Say goodbye to sunspots and uneven tones with refined shade where you need it most."
    }
];

// DOM Elements
const productGrid = document.querySelector('.product-grid');
const cartIcon = document.querySelector('.cart-icon');
const cartCount = document.querySelector('.cart-count');
const cartOverlay = document.querySelector('.cart-overlay');
const cartSidebar = document.querySelector('.cart-sidebar');
const closeCart = document.querySelector('.close-cart');
const cartItems = document.querySelector('.cart-items');
const cartTotal = document.querySelector('.cart-total span');
const clearCartBtn = document.querySelector('#clear-cart');
const checkoutBtn = document.querySelector('#checkout');
const checkoutModal = document.querySelector('.checkout-modal');
const closeCheckout = document.querySelector('.close-checkout');
const checkoutForm = document.querySelector('#checkoutForm');
const successModal = document.querySelector('.success-modal');
const closeSuccess = document.querySelector('#close-success');
const hamburger = document.querySelector('.hamburger');
const mobileMenu = document.querySelector('.mobile-menu');
const productModal = document.querySelector('.product-modal');
const closeProductModalBtn = document.querySelector('.close-product-modal');

// Create Fullscreen Viewer Elements
const fullscreenViewer = document.createElement('div');
fullscreenViewer.className = 'fullscreen-image-viewer';
fullscreenViewer.innerHTML = `
    <div class="fullscreen-content">
        <span class="close-fullscreen">&times;</span>
        <img class="fullscreen-image" src="" alt="">
        <div class="image-nav">
            <button class="nav-btn prev-btn">&lt;</button>
            <button class="nav-btn next-btn">&gt;</button>
        </div>
    </div>
`;
document.body.appendChild(fullscreenViewer);

// Add Fullscreen Viewer Styles
const fullscreenStyles = document.createElement('style');
fullscreenStyles.textContent = `
    .fullscreen-image-viewer {
        display: none;
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.9);
        z-index: 2000;
        justify-content: center;
        align-items: center;
    }
    
    .fullscreen-image-viewer.active {
        display: flex;
    }
    
    .fullscreen-content {
        position: relative;
        max-width: 90%;
        max-height: 90%;
    }
    
    .fullscreen-image {
        max-width: 100%;
        max-height: 80vh;
        display: block;
        margin: 0 auto;
    }
    
    .close-fullscreen {
        position: absolute;
        top: -40px;
        right: 0;
        color: white;
        font-size: 35px;
        font-weight: bold;
        cursor: pointer;
    }
    
    .image-nav {
        position: absolute;
        top: 50%;
        width: 100%;
        display: flex;
        justify-content: space-between;
        transform: translateY(-50%);
    }
    
    .nav-btn {
        background: rgba(0, 0, 0, 0.5);
        color: white;
        border: none;
        font-size: 30px;
        padding: 10px 20px;
        cursor: pointer;
        border-radius: 5px;
    }
    
    .nav-btn:hover {
        background: rgba(0, 0, 0, 0.8);
    }
    
    /* Product image enhancements */
    .product-image {
        position: relative;
        cursor: pointer;
    }
    
    .product-image img {
        transition: transform 0.3s ease;
    }
    
    .product-image:hover img {
        transform: scale(1.02);
    }
    
    .view-gallery-btn {
        position: absolute;
        bottom: 15px;
        right: 15px;
        background: rgba(255, 255, 255, 0.9);
        color: var(--dark-color);
        border: none;
        padding: 8px 15px;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.3s ease;
        opacity: 0;
    }
    
    .product-image:hover .view-gallery-btn {
        opacity: 1;
    }
    
    .view-gallery-btn:hover {
        background: var(--primary-color);
        color: white;
    }
`;
document.head.appendChild(fullscreenStyles);

// Cart
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Fullscreen Viewer Variables
let currentImageIndex = 0;
let currentProductImages = [];

// Initialize the app
function init() {
    displayProducts();
    setupEventListeners();
    updateCartCount();
    renderCartItems();
}

// Display products
function displayProducts() {
    productGrid.innerHTML = '';
    
    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        
        const ratingStars = Array(Math.floor(product.rating)).fill('<i class="fas fa-star"></i>').join('');
        const hasHalfStar = product.rating % 1 !== 0;
        const fullRatingStars = ratingStars + (hasHalfStar ? '<i class="fas fa-star-half-alt"></i>' : '');
        
        // In the displayProducts() function, update the productCard.innerHTML:
    productCard.innerHTML = `
    <div class="product-image">
        <img src="${product.images[0]}" alt="${product.name}" class="main-product-image">
        ${product.images.length > 1 ? '<button class="view-gallery-btn">View Gallery</button>' : ''}
    </div>
    <div class="product-info">
        <h3 class="product-title">${product.name}</h3>
        <div class="product-rating">
            ${fullRatingStars}
        </div>
        <div class="product-price">
            Dzd${product.price.toFixed(2)}
            ${product.oldPrice ? `<span>Dzd${product.oldPrice.toFixed(2)}</span>` : ''}
        </div>
        <p class="product-description">${product.description}</p>
        <button class="add-to-cart" data-id="${product.id}">Add to Cart</button>
    </div>
`;
        
        // Add click events for fullscreen viewer
        const productImage = productCard.querySelector('.product-image img');
        productImage.addEventListener('click', () => openFullscreenViewer(product.id, 0));
        
        const viewBtn = productCard.querySelector('.view-gallery-btn');
        if (viewBtn) {
            viewBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                openFullscreenViewer(product.id, 0);
            });
        }
        
        productCard.querySelector('.add-to-cart').addEventListener('click', addToCart);
        
        productGrid.appendChild(productCard);
    });
}

// Fullscreen Image Viewer Functions
function openFullscreenViewer(productId, imgIndex = 0) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    currentProductImages = product.images;
    currentImageIndex = imgIndex;
    
    const fullscreenImg = document.querySelector('.fullscreen-image');
    fullscreenImg.src = currentProductImages[currentImageIndex];
    fullscreenImg.alt = `${product.name} - Image ${currentImageIndex + 1}`;
    
    fullscreenViewer.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeFullscreenViewer() {
    fullscreenViewer.classList.remove('active');
    document.body.style.overflow = '';
}

function navigateImage(direction) {
    if (direction === 'next') {
        currentImageIndex = (currentImageIndex + 1) % currentProductImages.length;
    } else {
        currentImageIndex = (currentImageIndex - 1 + currentProductImages.length) % currentProductImages.length;
    }
    
    const fullscreenImg = document.querySelector('.fullscreen-image');
    fullscreenImg.src = currentProductImages[currentImageIndex];
}

// Cart Functions
function addToCart(e) {
    const productId = parseInt(e.currentTarget.dataset.id);
    const product = products.find(p => p.id === productId);
    
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }
    
    updateCart();
    showCartNotification(product.name);
}

function updateCart() {
    saveCartToLocalStorage();
    updateCartCount();
    renderCartItems();
}

function saveCartToLocalStorage() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartCount() {
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = totalItems;
}

function renderCartItems() {
    cartItems.innerHTML = '';
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        cartTotal.textContent = 'Dzd0.00';
        return;
    }

    let total = 0;
    cart.forEach(item => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        
        let imgSrc = item.images && item.images.length > 0 ? item.images[0] : '';
        
        cartItem.innerHTML = `
            <div class="cart-item-img-container">
                <img src="${imgSrc}" alt="${item.name}" class="cart-item-img" onerror="this.src='default-product.jpg';this.onerror=null;">
            </div>
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <p class="cart-item-price">Dzd${item.price.toFixed(2)}</p>
                <div class="cart-item-quantity">
                    <button class="quantity-btn decrease" data-id="${item.id}">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn increase" data-id="${item.id}">+</button>
                </div>
            </div>
            <button class="remove-item" data-id="${item.id}">
                <i class="fas fa-trash"></i>
            </button>
        `;
        
        cartItems.appendChild(cartItem);
        total += item.price * item.quantity;
        
        // Add event listeners to new buttons
        cartItem.querySelector('.decrease').addEventListener('click', updateQuantity);
        cartItem.querySelector('.increase').addEventListener('click', updateQuantity);
        cartItem.querySelector('.remove-item').addEventListener('click', removeItem);
    });
    
    cartTotal.textContent = `Dzd${total.toFixed(2)}`;
}

function updateQuantity(e) {
    e.stopPropagation();
    const productId = parseInt(e.currentTarget.dataset.id);
    const item = cart.find(item => item.id === productId);
    
    if (!item) return;
    
    if (e.currentTarget.classList.contains('increase')) {
        item.quantity += 1;
    } else if (e.currentTarget.classList.contains('decrease')) {
        if (item.quantity > 1) {
            item.quantity -= 1;
        } else {
            cart = cart.filter(item => item.id !== productId);
        }
    }
    
    updateCart();
}

function removeItem(e) {
    e.stopPropagation();
    const productId = parseInt(e.currentTarget.dataset.id);
    cart = cart.filter(item => item.id !== productId);
    updateCart();
}

function clearCart() {
    if (!confirm('Are you sure you want to clear your cart?')) return;
    cart = [];
    updateCart();
    showNotification('Cart cleared successfully');
}

function showCartNotification(productName) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${productName} added to cart</span>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Modal Functions
function openCartSidebar() {
    cartOverlay.classList.add('active');
    cartSidebar.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeCartSidebar() {
    cartOverlay.classList.remove('active');
    cartSidebar.classList.remove('active');
    document.body.style.overflow = '';
}

function openProductModal(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    document.querySelector('.product-modal-details h2').textContent = product.name;
    document.querySelector('.product-modal-price').innerHTML = `
        Dzd${product.price.toFixed(2)}
        ${product.oldPrice ? `<span class="product-modal-old-price">Dzd${product.oldPrice.toFixed(2)}</span>` : ''}
    `;
    
    const ratingStars = Array(Math.floor(product.rating)).fill('<i class="fas fa-star"></i>').join('');
    const hasHalfStar = product.rating % 1 !== 0;
    document.querySelector('.product-modal-rating').innerHTML = ratingStars + 
        (hasHalfStar ? '<i class="fas fa-star-half-alt"></i>' : '');
    
    document.querySelector('.product-modal-description').textContent = product.description;
    
    const mainImage = document.querySelector('.product-modal-main-image');
    const thumbnailsContainer = document.querySelector('.product-modal-thumbnails');
    
    mainImage.src = product.images[0];
    mainImage.alt = product.name;
    
    thumbnailsContainer.innerHTML = '';
    product.images.forEach((image, index) => {
        const thumbnail = document.createElement('img');
        thumbnail.src = image;
        thumbnail.alt = `${product.name} - Image ${index + 1}`;
        thumbnail.className = 'product-modal-thumbnail' + (index === 0 ? ' active' : '');
        thumbnail.addEventListener('click', () => {
            mainImage.src = image;
            document.querySelectorAll('.product-modal-thumbnail').forEach(t => t.classList.remove('active'));
            thumbnail.classList.add('active');
        });
        thumbnailsContainer.appendChild(thumbnail);
    });
    
    const addToCartBtn = document.querySelector('.product-modal-actions .add-to-cart');
    if (addToCartBtn) {
        addToCartBtn.dataset.id = product.id;
        addToCartBtn.addEventListener('click', addToCart);
    }
    
    productModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
    document.querySelector('.product-modal-description').textContent = product.description;
}

function closeProductModal() {
    productModal.style.display = 'none';
    document.body.style.overflow = '';
}

function openCheckoutModal() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    checkoutModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeCheckoutModal() {
    checkoutModal.style.display = 'none';
    document.body.style.overflow = '';
}

function showSuccessModal() {
    checkoutModal.style.display = 'none';
    successModal.style.display = 'flex';
}

function closeSuccessModal() {
    successModal.style.display = 'none';
    document.body.style.overflow = '';
    clearCart();
}

function toggleMobileMenu() {
    mobileMenu.classList.toggle('active');
    document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
}

function submitCheckoutForm(e) {
    e.preventDefault();
    
    const name = document.querySelector('#name').value;
    const email = document.querySelector('#email').value;
    const phone = document.querySelector('#phone').value;
    const streetAddress = document.querySelector('#street-address').value;
    const city = document.querySelector('#city').value;
    const notes = document.querySelector('#notes').value;
    
    const fullAddress = city ? `${streetAddress}, ${city}` : streetAddress;

    let orderDetails = `🛍️ *New Order from The NapNest* 🛍️\n\n`;
    orderDetails += `👤 *Customer Information:*\n`;
    orderDetails += `▸ Name: ${name}\n`;
    orderDetails += `▸ Email: ${email}\n`;
    orderDetails += `▸ Phone: ${phone}\n\n`;
    orderDetails += `🏠 *Shipping Address:*\n`;
    orderDetails += `▸ ${fullAddress}\n\n`;
    
    if (notes) {
        orderDetails += `📝 *Order Notes:*\n`;
        orderDetails += `▸ ${notes}\n\n`;
    }
    
    orderDetails += `🛒 *Order Items:*\n`;
    
    let total = 0;
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        orderDetails += `▸ ${item.name} - Dzd${item.price.toFixed(2)} × ${item.quantity} = Dzd${itemTotal.toFixed(2)}\n`;
        total += itemTotal;
    });
    
    orderDetails += `\n💵 *Total: Dzd${total.toFixed(2)}*`;
    
    const botToken = '7878277611:AAEGKHZwkJFH5FmZaqgnm61F2Wh_SJEfWkE';
    const chatId = '5188211752';
    const telegramUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;
    
    fetch(telegramUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            chat_id: chatId,
            text: orderDetails,
            parse_mode: 'Markdown'
        }),
    })
    .then(response => response.json())
    .then(data => {
        console.log('Order sent to Telegram:', data);
        showSuccessModal();
    })
    .catch(error => {
        console.error('Error sending order to Telegram:', error);
        showSuccessModal();
    });
}

// Setup Event Listeners
function setupEventListeners() {
    // Cart
    cartIcon.addEventListener('click', openCartSidebar);
    cartOverlay.addEventListener('click', closeCartSidebar);
    closeCart.addEventListener('click', closeCartSidebar);
    
    // Clear cart
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', clearCart);
    }
    
    // Checkout
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', openCheckoutModal);
    }
    
    // Checkout modal
    closeCheckout.addEventListener('click', closeCheckoutModal);
    window.addEventListener('click', (e) => {
        if (e.target === checkoutModal) {
            closeCheckoutModal();
        }
    });
    
    // Checkout form
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', submitCheckoutForm);
    }
    
    // Success modal
    if (closeSuccess) {
        closeSuccess.addEventListener('click', closeSuccessModal);
    }
    
    // Mobile menu
    hamburger.addEventListener('click', toggleMobileMenu);
    document.querySelectorAll('.mobile-menu a').forEach(link => {
        link.addEventListener('click', toggleMobileMenu);
    });
    
    // Logo click
    const logoLink = document.querySelector('.logo a');
    if (logoLink) {
        logoLink.addEventListener('click', (e) => {
            if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
                e.preventDefault();
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            }
        });
    }
    
    // Smooth scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const headerHeight = document.querySelector('.header').offsetHeight;
                const targetPosition = targetElement.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Scroll header effect
    window.addEventListener('scroll', () => {
        const header = document.querySelector('.header');
        if (header) {
            if (window.scrollY > 100) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }
    });
    
    // Product modal
    if (closeProductModalBtn) {
        closeProductModalBtn.addEventListener('click', closeProductModal);
    }
    window.addEventListener('click', (e) => {
        if (e.target === productModal) {
            closeProductModal();
        }
    });
    
    // Fullscreen viewer
    document.querySelector('.close-fullscreen').addEventListener('click', closeFullscreenViewer);
    document.querySelector('.prev-btn').addEventListener('click', () => navigateImage('prev'));
    document.querySelector('.next-btn').addEventListener('click', () => navigateImage('next'));
    fullscreenViewer.addEventListener('click', (e) => {
        if (e.target === fullscreenViewer) {
            closeFullscreenViewer();
        }
    });
}

// Keyboard navigation for fullscreen viewer
document.addEventListener('keydown', (e) => {
    if (fullscreenViewer.classList.contains('active')) {
        if (e.key === 'Escape') {
            closeFullscreenViewer();
        } else if (e.key === 'ArrowRight') {
            navigateImage('next');
        } else if (e.key === 'ArrowLeft') {
            navigateImage('prev');
        }
    }
});

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', init);

//send email contact

function sendEmail(){
    const templateParms = {
        name: document.querySelector("#name").value,
        email: document.querySelector("#email").value,
        message: document.querySelector("#message").value,
    };

    emailjs
    .send("service_ikadr5k" ,"template_flsk2va", templateParms)
    .then(()=>
        alert("Email sent successfully!")
    
    .catch(()=>
        alert("Failed to send email. Please try again")
    ));
}
