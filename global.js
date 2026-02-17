/* ============================================
   TOYO TOYS - UNIFIED GLOBAL JAVASCRIPT
   Universal Cart, AI, Navigation & Animations
   ============================================ */

// ============================================
// GLOBAL CONFIGURATION
// ============================================
const TOYO_CONFIG = {
    cartKey: 'toyoCart', // Unified cart storage key
    categories: [
        { name: 'Marvel', url: '/marvels/index.html' },
        { name: 'WWE', url: '/wwe/wwe.html' },
        { name: 'LEGO', url: '/lego/lego.htm' },
        { name: 'Hot Wheels', url: '/HOT WHEELS/index.html' }
    ],
    aiContext: {
        home: {
            greeting: "Hi! Main TOYO AI hoon. Aapke liye perfect toy dhoondne mein help karun?",
            suggestions: [
                "Check our new arrivals - latest Marvel & WWE collectibles!",
                "Visit the Toy Store for exclusive deals",
                "Browse our premium LEGO collection"
            ]
        },
        marvel: {
            greeting: "Avengers assemble! K kis Marvel hero ki toy dekhna chahain ge?",
            suggestions: [
                "Iron Man MK-85 - Electronic helmet with LED lights",
                "Infinity Gauntlet - 1:1 scale collectible",
                "Spider-Man No Way Home - Hot Toys premium figure"
            ]
        },
        wwe: {
            greeting: "WWE Universe! Kaunsa Superstar aapko pasand hai?",
            suggestions: [
                "Roman Reigns Elite - The Tribal Chief",
                "John Cena Basic - Never Give Up spirit",
                "WWE Championship Belt - Kid-size replica"
            ]
        },
        lego: {
            greeting: "Builder banne ke liye taiyar hain? Kiska LEGO set chahiye?",
            suggestions: [
                "LEGO Star Wars Millennium Falcon - 7,500+ pieces",
                "LEGO Technic Lamborghini - Advanced building set",
                "LEGO Harry Potter Hogwarts Castle"
            ]
        },
        hotwheels: {
            greeting: "Speed demons! Kaunsi car collect karna chahain ge?",
            suggestions: [
                "Tesla Cybertruck - Limited edition",
                "Porsche 911 GT3 RS - Premium die-cast",
                "Lamborghini Revuelto - Hypercar collection"
            ]
        }
    }
};

// ============================================
// UNIFIED CART SYSTEM
// ============================================
let cart = JSON.parse(localStorage.getItem(TOYO_CONFIG.cartKey)) || [];

function saveCart() {
    localStorage.setItem(TOYO_CONFIG.cartKey, JSON.stringify(cart));
    updateCartUI();
}

function addToCart(product) {
    // Handle both old format (name, price, image) and new format (product object)
    let item;
    if (typeof product === 'object') {
        item = {
            id: product.id || Date.now(),
            name: product.name,
            price: product.price,
            priceDisplay: product.priceDisplay || 'PKR ' + product.price.toLocaleString(),
            img: product.image || product.img,
            quantity: 1
        };
    } else {
        // Old format: addToCart(name, price, image)
        const name = arguments[0];
        const priceStr = arguments[1].toString();
        const price = parseInt(priceStr.replace(/[^0-9]/g, ''));
        const img = arguments[2] || '';
        
        item = {
            id: Date.now(),
            name: name,
            price: price,
            priceDisplay: 'PKR ' + price.toLocaleString(),
            img: img,
            quantity: 1
        };
    }
    
    const existingItem = cart.find(i => i.name === item.name);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push(item);
    }
    
    saveCart();
    showNotification(`${item.name} added to cart!`);
    return false; // Prevent form submission
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
        }
    }
}

function getCartTotal() {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

function updateCartUI() {
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    if (!cartCount || !cartItems || !cartTotal) return;
    
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <p>Your cart is empty</p>
            </div>
        `;
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.img || 'https://placehold.co/60?text=IMG'}" alt="${item.name}">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">${item.priceDisplay || 'PKR ' + item.price.toLocaleString()}</div>
                    <div class="cart-item-qty">
                        <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                        <span class="qty-value">${item.quantity}</span>
                        <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                    </div>
                </div>
                <button class="remove-item" onclick="removeFromCart(${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `).join('');
    }
    
    cartTotal.textContent = 'PKR ' + getCartTotal().toLocaleString();
}

function toggleCart() {
    const sidebar = document.getElementById('cartSidebar');
    if (sidebar) {
        sidebar.classList.toggle('open');
    }
}

function checkout() {
    if (cart.length === 0) {
        showNotification('Your cart is empty!');
        return;
    }
    const total = getCartTotal();
    alert(`Proceeding to checkout...\nTotal: PKR ${total.toLocaleString()}`);
}

// ============================================
// TOYO AI CHATBOT - Context Aware
// ============================================
let aiConversation = [];

function getCurrentPageContext() {
    const path = window.location.pathname.toLowerCase();
    if (path.includes('marvel')) return 'marvel';
    if (path.includes('wwe')) return 'wwe';
    if (path.includes('lego')) return 'lego';
    if (path.includes('hot') || path.includes('wheel')) return 'hotwheels';
    return 'home';
}

function toggleAI() {
    const window = document.getElementById('aiWindow');
    if (window) {
        window.style.display = window.style.display === 'flex' ? 'none' : 'flex';
    }
}

function startAIChat() {
    const context = getCurrentPageContext();
    const contextData = TOYO_CONFIG.aiContext[context] || TOYO_CONFIG.aiContext.home;
    
    addAIMessage(contextData.greeting);
    
    // Show context-specific suggestions
    setTimeout(() => {
        addAIMessage("Mere paas kuch suggestions hain:");
        contextData.suggestions.forEach(suggestion => {
            addAIMessage(suggestion);
        });
        
        addAIOptions([
            { text: "Show me new arrivals", action: 'new_arrivals' },
            { text: "I want to buy something", action: 'buy' },
            { text: "Help me choose", action: 'help' }
        ]);
    }, 500);
}

function addAIMessage(text) {
    const chatBody = document.getElementById('aiBody');
    if (!chatBody) return;
    
    const msgDiv = document.createElement('p');
    msgDiv.className = 'ai-msg';
    msgDiv.textContent = text;
    chatBody.appendChild(msgDiv);
    chatBody.scrollTop = chatBody.scrollHeight;
}

function addUserMessage(text) {
    const chatBody = document.getElementById('aiBody');
    if (!chatBody) return;
    
    const msgDiv = document.createElement('p');
    msgDiv.className = 'ai-msg user-msg';
    msgDiv.textContent = text;
    chatBody.appendChild(msgDiv);
    chatBody.scrollTop = chatBody.scrollHeight;
}

function addAIOptions(options) {
    const chatBody = document.getElementById('aiBody');
    if (!chatBody) return;
    
    const optionsDiv = document.createElement('div');
    optionsDiv.className = 'ai-options';
    
    options.forEach(opt => {
        const btn = document.createElement('button');
        btn.textContent = opt.text;
        btn.onclick = () => handleAIAction(opt.action, opt.text, optionsDiv);
        optionsDiv.appendChild(btn);
    });
    
    chatBody.appendChild(optionsDiv);
    chatBody.scrollTop = chatBody.scrollHeight;
}

function handleAIAction(action, text, parentDiv) {
    parentDiv.remove();
    addUserMessage(text);
    
    setTimeout(() => {
        switch(action) {
            case 'new_arrivals':
                addAIMessage("Niche dekhein hamare latest arrivals!");
                addAIOptions([
                    { text: "Marvel Collection", action: 'goto_marvel' },
                    { text: "WWE Collection", action: 'goto_wwe' },
                    { text: "LEGO Sets", action: 'goto_lego' }
                ]);
                break;
            case 'buy':
                addAIMessage("Kis category mein shopping karni hai?");
                addAIOptions([
                    { text: "Marvel", action: 'goto_marvel' },
                    { text: "WWE", action: 'goto_wwe' },
                    { text: "LEGO", action: 'goto_lego' },
                    { text: "Hot Wheels", action: 'goto_hotwheels' }
                ]);
                break;
            case 'help':
                addAIMessage("Tell me more about who you're buying for:");
                addAIOptions([
                    { text: "For a boy", action: 'for_boy' },
                    { text: "For a girl", action: 'for_girl' },
                    { text: "For collector", action: 'for_collector' }
                ]);
                break;
            case 'for_boy':
                addAIMessage("Boys ke liye WWE aur Hot Wheels sabse popular hain!");
                addAIOptions([
                    { text: "WWE Figures", action: 'goto_wwe' },
                    { text: "Hot Wheels", action: 'goto_hotwheels' }
                ]);
                break;
            case 'for_girl':
                addAIMessage("Girls ke liye LEGO aur Barbie collection best hai!");
                addAIOptions([
                    { text: "LEGO Friends", action: 'goto_lego' }
                ]);
                break;
            case 'for_collector':
                addAIMessage("Collectors ke liye Hot Toys aur premium LEGO sets available hain!");
                addAIOptions([
                    { text: "Hot Toys", action: 'goto_marvel' },
                    { text: "Premium LEGO", action: 'goto_lego' }
                ]);
                break;
            case 'goto_marvel':
                window.location.href = '/marvels/index.html';
                break;
            case 'goto_wwe':
                window.location.href = '/wwe/wwe.html';
                break;
            case 'goto_lego':
                window.location.href = '/lego/lego.htm';
                break;
            case 'goto_hotwheels':
                window.location.href = '/HOT WHEELS/index.html';
                break;
        }
    }, 600);
}

// ============================================
// NAVIGATION & UI
// ============================================
function toggleMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const nav = document.getElementById('main-nav');
    
    if (hamburger && nav) {
        hamburger.classList.toggle('active');
        nav.classList.toggle('active');
    }
}

function toggleOTT() {
    const dropdown = document.getElementById('ottDropdown');
    if (dropdown) {
        dropdown.classList.toggle('active');
    }
}

// Close dropdowns when clicking outside
document.addEventListener('click', (e) => {
    const dropdown = document.getElementById('ottDropdown');
    const trigger = document.querySelector('.ott-trigger');
    if (dropdown && trigger && !dropdown.contains(e.target) && !trigger.contains(e.target)) {
        dropdown.classList.remove('active');
    }
});

// Set active navigation link
function setActiveNavLink() {
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.main-nav a');
    
    navLinks.forEach(link => {
        const linkPath = new URL(link.href).pathname;
        if (currentPath.includes(linkPath.replace('.html', '').replace('/', '')) || 
            (currentPath === '/' && linkPath.includes('index'))) {
            link.classList.add('active-link');
        }
    });
}

// ============================================
// NOTIFICATION SYSTEM
// ============================================
function showNotification(message) {
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    const notif = document.createElement('div');
    notif.className = 'notification';
    notif.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
    document.body.appendChild(notif);
    
    setTimeout(() => notif.classList.add('show'), 10);
    setTimeout(() => {
        notif.classList.remove('show');
        setTimeout(() => notif.remove(), 300);
    }, 3000);
}

// ============================================
// GSAP & LENIS ANIMATIONS
// ============================================
function initAnimations() {
    // Check if GSAP is available
    if (typeof gsap !== 'undefined') {
        // Hero section animations
        gsap.from('.hero-text-box', {
            duration: 1,
            x: -100,
            opacity: 0,
            ease: 'power3.out'
        });
        
        gsap.from('.hero-visual-box', {
            duration: 1,
            x: 100,
            opacity: 0,
            ease: 'power3.out',
            delay: 0.3
        });
        
        // Product cards staggered reveal
        gsap.from('.trending-card, .product-card, .age-card', {
            duration: 0.8,
            y: 50,
            opacity: 0,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: '.trending-section, .shop-by-age-section',
                start: 'top 80%'
            }
        });
    }
    
    // Check if Lenis is available for smooth scrolling
    if (typeof Lenis !== 'undefined') {
        const lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smooth: true
        });
        
        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        
        requestAnimationFrame(raf);
    }
}

// ============================================
// BACK TO TOP BUTTON
// ============================================
function initBackToTop() {
    const backToTop = document.querySelector('.back-to-top');
    if (!backToTop) return;
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
    });
}

// ============================================
// ESCAPE KEY TO CLOSE MODALS
// ============================================
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        // Close cart
        const cartSidebar = document.getElementById('cartSidebar');
        if (cartSidebar) cartSidebar.classList.remove('open');
        
        // Close AI
        const aiWindow = document.getElementById('aiWindow');
        if (aiWindow) aiWindow.style.display = 'none';
        
        // Close dropdowns
        const ottDropdown = document.getElementById('ottDropdown');
        if (ottDropdown) ottDropdown.classList.remove('active');
    }
});

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    // Initialize cart UI
    updateCartUI();
    
    // Set active navigation
    setActiveNavLink();
    
    // Initialize back to top
    initBackToTop();
    
    // Initialize animations
    initAnimations();
    
    // Initialize AI if on page
    const aiTrigger = document.querySelector('.ai-trigger-btn');
    if (aiTrigger) {
        aiTrigger.addEventListener('click', startAIChat);
    }
    
    console.log('TOYO Toys Global JS Initialized');
});

// Export functions to global scope for HTML onclick handlers
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.toggleCart = toggleCart;
window.checkout = checkout;
window.toggleAI = toggleAI;
window.startAIChat = startAIChat;
window.toggleMobileMenu = toggleMobileMenu;
window.toggleOTT = toggleOTT;
window.showNotification = showNotification;
