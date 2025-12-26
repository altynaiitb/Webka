
class Cart {
    constructor() {
        this.items = JSON.parse(localStorage.getItem('moonCart')) || [];
        this.updateUI();
    }

    add(item) {
        const existing = this.items.find(i => i.name === item.name);
        if (existing) {
            existing.quantity++;
        } else {
            this.items.push(item);
        }
        this.save();
        this.updateUI();
        this.openCart();
    }

    changeQuantity(index, delta) {
        const item = this.items[index];
        item.quantity += delta;

        if (item.quantity <= 0) {
            this.items.splice(index, 1);
        }

        this.save();
        this.updateUI();
    }

    remove(index) {
        this.items.splice(index, 1);
        this.save();
        this.updateUI();
    }

    save() {
        localStorage.setItem('moonCart', JSON.stringify(this.items));
    }

    getTotal() {
        return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }

    getCount() {
        return this.items.reduce((sum, item) => sum + item.quantity, 0);
    }

    updateUI() {
        const countEl = document.getElementById('cart-count');
        if (countEl) countEl.innerText = this.getCount();

        const itemsList = document.getElementById('cart-items');
        const totalEl = document.getElementById('cart-total');

        if (itemsList && totalEl) {
            itemsList.innerHTML = '';
            if (this.items.length === 0) {
                itemsList.innerHTML = '<p style="text-align:center; margin-top:50px; color:#999;">Your bag is empty.</p>';
            }
            
            this.items.forEach((item, index) => {
                const li = document.createElement('li');
                li.className = 'cart-item';
                li.innerHTML = `
                    <img src="${item.image}" alt="${item.name}">
                    <div style="flex:1;">
                        <h4 style="margin:0 0 5px;">${item.name}</h4>
                        <div class="qty-controls">
                            <button onclick="app.cart.changeQuantity(${index}, -1)">−</button>
                            <span>${item.quantity}</span>
                            <button onclick="app.cart.changeQuantity(${index}, 1)">+</button>
                        </div>
                        <div style="margin-top:5px; color:#777; font-size:0.9em">
                            $${(item.price * item.quantity).toFixed(2)}
                        </div>
                    </div>
                    <button onclick="app.cart.remove(${index})" class="remove-btn">&times;</button>
                `;
                itemsList.appendChild(li);
            });
            totalEl.innerText = `Subtotal: $${this.getTotal().toFixed(2)}`;
        }
    }

    openCart() {
        document.getElementById('cart-popup')?.classList.add('open');
        document.getElementById('cart-overlay')?.classList.add('open');
    }
    closeCart() {
        document.getElementById('cart-popup')?.classList.remove('open');
        document.getElementById('cart-overlay')?.classList.remove('open');
    }
}

const app = { cart: new Cart() };

document.addEventListener('DOMContentLoaded', () => {

    const cartTrigger = document.getElementById('cart-trigger');
    const closeCartBtn = document.getElementById('close-cart');
    const overlay = document.getElementById('cart-overlay');

    if (cartTrigger) cartTrigger.addEventListener('click', () => app.cart.openCart());
    if (closeCartBtn) closeCartBtn.addEventListener('click', () => app.cart.closeCart());
    if (overlay) overlay.addEventListener('click', () => app.cart.closeCart());

    const buyBtns = document.querySelectorAll('.buyBtn');
    buyBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const card = e.target.closest('.product');
            const name = card.querySelector('h3').innerText;
            const price = parseFloat(card.querySelector('.price').innerText.replace('$', ''));
            const image = card.querySelector('img').src;

            app.cart.add({ name, price, image, quantity: 1 });
            showToast(`Added ${name} to bag`);
        });
    });

    const showMoreBtn = document.getElementById('showMoreBtn');
    if (showMoreBtn) {
        showMoreBtn.addEventListener('click', () => {
            const hidden = document.querySelectorAll('.product.hidden');
            hidden.forEach(el => {
                el.classList.remove('hidden');
                el.classList.add('revealed');
            });
            showMoreBtn.style.display = 'none';
        });
    }

    const regForm = document.getElementById('registration-form');
    if (regForm) {
        regForm.addEventListener('submit', (e) => {
            e.preventDefault();
            alert("Registration form submitted successfully!");
            window.location.href = 'main.html';
        });
    }

    const scrollObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                scrollObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    document.querySelectorAll('.reveal-on-scroll').forEach(el => scrollObserver.observe(el));

    window.addEventListener('scroll', () => {
        const header = document.querySelector('header');
        if (window.scrollY > 50) header.classList.add('scrolled');
        else header.classList.remove('scrolled');
    });

    // --- ЗДЕСЬ БЫЛА ОШИБКА ---
    // Мы закрываем цикл товаров, и только потом пишем таймер
    document.querySelectorAll('.product').forEach(card => {
        card.addEventListener('click', () => {
            document.querySelectorAll('.product').forEach(p => p.classList.remove('selected'));
            card.classList.toggle('selected');
        });
    }); 
    // ^^^ Вот эта скобка закрывает работу с товарами
    

    // --- BLACK FRIDAY COUNTDOWN TIMER (ТЕПЕРЬ НА ПРАВИЛЬНОМ МЕСТЕ) ---
    const timerElement = document.getElementById('timer');
    
    if (timerElement) {
        // Установим дату в будущем (например, 2026 год), чтобы таймер тикал
        const deadline = new Date("Dec 11, 2025 00:00:00").getTime();

        const countdownInterval = setInterval(function() {
            const now = new Date().getTime();
            const distance = deadline - now;

            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);

            timerElement.innerHTML = `${days}d ${hours}h ${minutes}m ${seconds}s`;

            if (distance < 0) {
                clearInterval(countdownInterval);
                const bar = document.getElementById('countdown-bar');
                if (bar) {
                    bar.innerHTML = "The sale has ended.";
                }
            }
        }, 1000);
    }

});

function showToast(msg) {
    const toast = document.getElementById('toast-message');
    if(toast) {
        toast.innerText = msg;
        toast.style.display = 'block';
        setTimeout(() => toast.style.display = 'none', 3000);
    }
}