// Data Storage
let books = JSON.parse(localStorage.getItem('books')) || [
    {
        id: 1,
        title: "The Great Gatsby",
        author: "F. Scott Fitzgerald",
        category: "fiction",
        price: 12.99,
        stock: 15,
        description: "A classic American novel set in the Jazz Age, exploring themes of wealth, love, and the American Dream.",
        rating: 4.5,
        reviews: []
    },
    {
        id: 2,
        title: "To Kill a Mockingbird",
        author: "Harper Lee",
        category: "fiction",
        price: 14.99,
        stock: 20,
        description: "A gripping tale of racial injustice and childhood innocence in the American South.",
        rating: 4.7,
        reviews: []
    },
    {
        id: 3,
        title: "1984",
        author: "George Orwell",
        category: "sci-fi",
        price: 13.99,
        stock: 25,
        description: "A dystopian social science fiction novel about totalitarian control and surveillance.",
        rating: 4.6,
        reviews: []
    },
    {
        id: 4,
        title: "The Psychology of Money",
        author: "Morgan Housel",
        category: "non-fiction",
        price: 16.99,
        stock: 12,
        description: "Timeless lessons on wealth, greed, and happiness from a financial expert.",
        rating: 4.4,
        reviews: []
    },
    {
        id: 5,
        title: "The Silent Patient",
        author: "Alex Michaelides",
        category: "mystery",
        price: 15.99,
        stock: 18,
        description: "A psychological thriller about a woman who refuses to speak after allegedly murdering her husband.",
        rating: 4.3,
        reviews: []
    }
];

let sales = JSON.parse(localStorage.getItem('sales')) || [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let isLoggedIn = false;

// Tracking viewed items to manage counter visibility
let viewedItems = JSON.parse(localStorage.getItem('viewedItems')) || {
    orders: {},
    reviews: {},
    sales: {},
    allReviews: {}
};

// Helper to mark item IDs as viewed per type and user
function markItemsAsViewed(type, ids) {
    if (!currentUser || !Array.isArray(ids) || ids.length === 0) return;
    if (!viewedItems[type]) viewedItems[type] = {};
    const key = currentUser.email;
    if (!Array.isArray(viewedItems[type][key])) viewedItems[type][key] = [];

    const seen = new Set(viewedItems[type][key]);
    ids.forEach(id => {
        if (!seen.has(id)) {
            seen.add(id);
        }
    });
    viewedItems[type][key] = Array.from(seen);
    saveData();
}

// Helper to notify a customer that an order changed (make it "unviewed")
function markOrderAsUnviewedForCustomer(customerEmail, orderId) {
    if (!customerEmail || !orderId) return;
    if (!viewedItems.orders[customerEmail]) {
        viewedItems.orders[customerEmail] = [];
    }
    // Ensure it's not marked as viewed so it shows as new
    viewedItems.orders[customerEmail] = (viewedItems.orders[customerEmail] || []).filter(id => id !== orderId);
    saveData();
}

// Authentication Functions
function login(username, password) {
    if ((username === 'customer' && password === '1234') || 
        (username === 'librarian' && password === '1234')) {
        currentUser = {
            username: username,
            role: username,
            email: username + '@wordcrafters.com',
            name: username.charAt(0).toUpperCase() + username.slice(1)
        };
        isLoggedIn = true;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        // Show welcome message and logout button
        document.getElementById('welcomeText').textContent = `Welcome, ${currentUser.name}!`;
        document.getElementById('authSection').style.display = 'flex';
        
        // Hide login section and show appropriate interface
        showSection(currentUser.role + 'Section');
        
        // Update nav buttons based on role
        if (currentUser.role === 'customer') {
            document.getElementById('customerBtn').classList.add('active');
            document.getElementById('librarianBtn').classList.remove('active');
            displayBooks();
            updateAllCounters();
        } else {
            document.getElementById('librarianBtn').classList.add('active');
            document.getElementById('customerBtn').classList.remove('active');
            displayBooksTable();
            displaySalesTable();
            displayAllReviews();
            updateAllCounters();
        }
        
        return true;
    }
    return false;
}

function logout() {
    currentUser = null;
    isLoggedIn = false;
    localStorage.removeItem('currentUser');
    cart = [];
    localStorage.removeItem('cart');
    
    // Hide auth section and show login
    document.getElementById('authSection').style.display = 'none';
    showSection('loginSection');
    
    // Reset nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    updateCartCount();
}

function checkAuthAndRedirect() {
    if (!isLoggedIn || !currentUser) {
        showSection('loginSection');
        return false;
    }
    return true;
}

// Utility Functions
function saveData() {
    localStorage.setItem('books', JSON.stringify(books));
    localStorage.setItem('sales', JSON.stringify(sales));
    localStorage.setItem('cart', JSON.stringify(cart));
    localStorage.setItem('viewedItems', JSON.stringify(viewedItems));
}

function generateId(array) {
    return array.length > 0 ? Math.max(...array.map(item => item.id)) + 1 : 1;
}

function formatDate(date) {
    return new Date(date).toLocaleDateString();
}

function generateStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    let stars = '';
    
    for (let i = 0; i < fullStars; i++) {
        stars += '★';
    }
    if (hasHalfStar) {
        stars += '☆';
    }
    for (let i = fullStars + (hasHalfStar ? 1 : 0); i < 5; i++) {
        stars += '☆';
    }
    
    return stars;
}

// Navigation Functions
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
}

function showTab(tabId, navClass) {
    // Remove active class from all tabs
    document.querySelectorAll(`.${navClass} .tab-btn`).forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Add active class to selected tab
    event.target.classList.add('active');
    document.getElementById(tabId).classList.add('active');
}

// Modal Functions
function openModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
    
    // Clear forms
    if (modalId === 'bookFormModal') {
        document.getElementById('bookForm').reset();
        document.getElementById('bookId').value = '';
        document.getElementById('bookFormTitle').textContent = 'Add New Book';
    } else if (modalId === 'saleFormModal') {
        document.getElementById('saleForm').reset();
        document.getElementById('saleId').value = '';
        document.getElementById('saleFormTitle').textContent = 'Record New Sale';
    } else if (modalId === 'reviewModal') {
        document.getElementById('reviewForm').reset();
        document.getElementById('reviewBookId').value = '';
    }
}

// Customer Functions
function displayBooks(booksToShow = books) {
    const booksList = document.getElementById('booksList');
    booksList.innerHTML = '';
    
    if (booksToShow.length === 0) {
        booksList.innerHTML = '<p>No books found.</p>';
        return;
    }
    
    booksToShow.forEach(book => {
        const bookCard = document.createElement('div');
        bookCard.className = 'book-card';
        bookCard.innerHTML = `
            <h3>${book.title}</h3>
            <p class="author">by ${book.author}</p>
            <span class="category">${book.category}</span>
            <p class="price">$${book.price.toFixed(2)}</p>
            <p class="stock">${book.stock} in stock</p>
            <div class="rating">
                <span class="star-rating">${generateStars(book.rating)}</span>
                <span>(${book.rating}/5)</span>
            </div>
            <p class="description">${book.description}</p>
            <div class="book-actions">
                <button class="btn-small btn-cart" onclick="addToCart(${book.id})">Add to Cart</button>
                <button class="btn-small btn-review" onclick="openReviewModal(${book.id})">Review</button>
            </div>
        `;
        booksList.appendChild(bookCard);
    });
}

function filterBooks() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const categoryFilter = document.getElementById('categoryFilter').value;
    const sortBy = document.getElementById('sortBy').value;
    
    let filteredBooks = books.filter(book => {
        const matchesSearch = book.title.toLowerCase().includes(searchTerm) || 
                            book.author.toLowerCase().includes(searchTerm);
        const matchesCategory = !categoryFilter || book.category === categoryFilter;
        return matchesSearch && matchesCategory;
    });
    
    // Sort books
    filteredBooks.sort((a, b) => {
        switch (sortBy) {
            case 'title':
                return a.title.localeCompare(b.title);
            case 'price':
                return a.price - b.price;
            case 'rating':
                return b.rating - a.rating;
            default:
                return 0;
        }
    });
    
    displayBooks(filteredBooks);
}

function addToCart(bookId) {
    const book = books.find(b => b.id === bookId);
    if (!book || book.stock <= 0) {
        alert('Book is out of stock');
        return;
    }
    
    const existingItem = cart.find(item => item.bookId === bookId);
    if (existingItem) {
        if (existingItem.quantity < book.stock) {
            existingItem.quantity++;
        } else {
            alert('Cannot add more items than available stock');
            return;
        }
    } else {
        cart.push({
            bookId: bookId,
            quantity: 1,
            customerEmail: currentUser.email
        });
    }
    
    updateCartCount();
    saveData();
    alert('Added to cart!');
}

function updateCartCount() {
    const cartCount = document.getElementById('cartCount');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
}

function updateAllCounters() {
    if (!currentUser) return;
    
    if (currentUser.role === 'customer') {
        // Update My Orders counter - show only new/unviewed orders
        const customerOrders = sales.filter(sale => sale.customerEmail === currentUser.email);
        const userViewedOrders = viewedItems.orders[currentUser.email] || [];
        const newOrdersCount = customerOrders.filter(order => !userViewedOrders.includes(order.id)).length;
        updateCounter('ordersCount', newOrdersCount);
        
        // Update My Reviews counter - show only new/unviewed reviews
        let customerReviews = [];
        books.forEach(book => {
            book.reviews.forEach(review => {
                if (review.customerEmail === currentUser.email) {
                    customerReviews.push(review);
                }
            });
        });
        const userViewedReviews = viewedItems.reviews[currentUser.email] || [];
        const newReviewsCount = customerReviews.filter(review => !userViewedReviews.includes(review.id)).length;
        updateCounter('myReviewsCount', newReviewsCount);
        
        // Update cart counter
        updateCartCount();
    } else if (currentUser.role === 'librarian') {
        // Update Manage Sales counter - show only new/unviewed sales
        const viewedSales = viewedItems.sales[currentUser.email] || [];
        const newSalesCount = sales.filter(sale => !viewedSales.includes(sale.id)).length;
        updateCounter('salesCount', newSalesCount);
        
        // Update Customer Reviews counter - show only new/unviewed reviews
        let allReviews = [];
        books.forEach(book => {
            allReviews = allReviews.concat(book.reviews);
        });
        const viewedAllReviews = viewedItems.allReviews[currentUser.email] || [];
        const newAllReviewsCount = allReviews.filter(review => !viewedAllReviews.includes(review.id)).length;
        updateCounter('allReviewsCount', newAllReviewsCount);
    }
}

function updateCounter(counterId, count) {
    const counter = document.getElementById(counterId);
    if (counter) {
        counter.textContent = count;
        if (count > 0) {
            counter.classList.add('show');
        } else {
            counter.classList.remove('show');
        }
    }
}

function purchaseCart() {
    if (cart.length === 0) {
        alert('Cart is empty');
        return;
    }
    
    cart.forEach(cartItem => {
        const book = books.find(b => b.id === cartItem.bookId);
        if (book && book.stock >= cartItem.quantity) {
            // Create sale record
            const sale = {
                id: generateId(sales),
                customerName: currentUser.name,
                customerEmail: currentUser.email,
                bookId: cartItem.bookId,
                bookTitle: book.title,
                quantity: cartItem.quantity,
                totalPrice: book.price * cartItem.quantity,
                status: 'pending',
                date: new Date().toISOString()
            };
            sales.push(sale);
            
            // Update book stock
            book.stock -= cartItem.quantity;
        }
    });
    
    // Clear cart
    cart = [];
    updateCartCount();
    saveData();
    updateAllCounters();
    
    alert('Purchase completed! Check your orders.');
    displayCustomerOrders();
}

function displayCustomerOrders(statusFilter = 'all') {
    const ordersList = document.getElementById('ordersList');
    ordersList.innerHTML = '';
    
    let customerSales = sales.filter(sale => sale.customerEmail === currentUser.email);
    
    if (statusFilter !== 'all') {
        customerSales = customerSales.filter(sale => sale.status === statusFilter);
    }
    
    if (customerSales.length === 0) {
        ordersList.innerHTML = '<p>No orders found.</p>';
        return;
    }
    
    customerSales.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Mark orders as viewed only if Orders tab is active/visible
    const isOrdersTabActive = document.getElementById('ordersTab')?.classList.contains('active');
    if (isOrdersTabActive) {
        markItemsAsViewed('orders', customerSales.map(sale => sale.id));
    }
    
    customerSales.forEach(sale => {
        const orderCard = document.createElement('div');
        orderCard.className = 'order-card';
        orderCard.innerHTML = `
            <div class="order-header">
                <h3>Order #${sale.id}</h3>
                <span class="order-status status-${sale.status}">${sale.status}</span>
            </div>
            <p><strong>Book:</strong> ${sale.bookTitle}</p>
            <p><strong>Quantity:</strong> ${sale.quantity}</p>
            <p><strong>Total:</strong> $${sale.totalPrice.toFixed(2)}</p>
            <p><strong>Date:</strong> ${formatDate(sale.date)}</p>
        `;
        ordersList.appendChild(orderCard);
    });
    
    // Update counter after viewing (only meaningful if tab was active)
    if (isOrdersTabActive) updateAllCounters();
}

function openReviewModal(bookId) {
    document.getElementById('reviewBookId').value = bookId;
    openModal('reviewModal');
}

function submitReview() {
    const bookId = parseInt(document.getElementById('reviewBookId').value);
    const rating = parseInt(document.getElementById('reviewRating').value);
    const text = document.getElementById('reviewText').value;
    
    if (!text.trim()) {
        alert('Please write a review');
        return;
    }
    
    const book = books.find(b => b.id === bookId);
    if (book) {
        const review = {
            id: Date.now(),
            customerEmail: currentUser.email,
            customerName: currentUser.name,
            rating: rating,
            text: text,
            date: new Date().toISOString()
        };
        
        book.reviews.push(review);
        
        // Recalculate book rating
        const totalRating = book.reviews.reduce((sum, r) => sum + r.rating, 0);
        book.rating = totalRating / book.reviews.length;
        
        saveData();
        closeModal('reviewModal');
        displayBooks();
        displayCustomerReviews();
        updateAllCounters();
        alert('Review submitted!');
    }
}

function displayCustomerReviews() {
    const myReviewsList = document.getElementById('myReviewsList');
    myReviewsList.innerHTML = '';
    
    const customerReviews = [];
    books.forEach(book => {
        book.reviews.forEach(review => {
            if (review.customerEmail === currentUser.email) {
                customerReviews.push({
                    ...review,
                    bookTitle: book.title
                });
            }
        });
    });
    
    if (customerReviews.length === 0) {
        myReviewsList.innerHTML = '<p>No reviews written yet.</p>';
        return;
    }
    
    customerReviews.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Mark reviews as viewed only if Reviews tab is active/visible
    const isReviewsTabActive = document.getElementById('reviewsTab')?.classList.contains('active');
    if (isReviewsTabActive) {
        markItemsAsViewed('reviews', customerReviews.map(r => r.id));
    }

    customerReviews.forEach(review => {
        const reviewCard = document.createElement('div');
        reviewCard.className = 'review-card';
        reviewCard.innerHTML = `
            <div class="review-header">
                <h3>${review.bookTitle}</h3>
                <div class="star-rating">${generateStars(review.rating)}</div>
            </div>
            <p>${review.text}</p>
            <p><small>Reviewed on ${formatDate(review.date)}</small></p>
        `;
        myReviewsList.appendChild(reviewCard);
    });

    // Update counters after viewing (only meaningful if tab was active)
    if (isReviewsTabActive) updateAllCounters();
}

// Librarian Functions
function displayBooksTable() {
    const booksTable = document.getElementById('booksTable');
    
    let tableHTML = `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Title</th>
                    <th>Author</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Rating</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    books.forEach(book => {
        tableHTML += `
            <tr>
                <td>${book.id}</td>
                <td>${book.title}</td>
                <td>${book.author}</td>
                <td>${book.category}</td>
                <td>$${book.price.toFixed(2)}</td>
                <td>${book.stock}</td>
                <td>${book.rating.toFixed(1)}</td>
                <td class="action-buttons">
                    <button class="btn-edit" onclick="editBook(${book.id})">Edit</button>
                    <button class="btn-delete" onclick="deleteBook(${book.id})">Delete</button>
                </td>
            </tr>
        `;
    });
    
    tableHTML += '</tbody></table>';
    booksTable.innerHTML = tableHTML;
}

function addBook() {
    const title = document.getElementById('bookTitle').value;
    const author = document.getElementById('bookAuthor').value;
    const category = document.getElementById('bookCategory').value;
    const price = parseFloat(document.getElementById('bookPrice').value);
    const stock = parseInt(document.getElementById('bookStock').value);
    const description = document.getElementById('bookDescription').value;
    const bookId = document.getElementById('bookId').value;
    
    if (!title || !author || !price || !stock) {
        alert('Please fill in all required fields');
        return;
    }
    
    if (bookId) {
        // Edit existing book
        const bookIndex = books.findIndex(b => b.id === parseInt(bookId));
        if (bookIndex !== -1) {
            books[bookIndex] = {
                ...books[bookIndex],
                title,
                author,
                category,
                price,
                stock,
                description
            };
        }
    } else {
        // Add new book
        const newBook = {
            id: generateId(books),
            title,
            author,
            category,
            price,
            stock,
            description,
            rating: 0,
            reviews: []
        };
        books.push(newBook);
    }
    
    saveData();
    closeModal('bookFormModal');
    displayBooksTable();
    displayBooks(); // Update customer view as well
    updateAllCounters();
    alert(bookId ? 'Book updated!' : 'Book added!');
}

function editBook(bookId) {
    const book = books.find(b => b.id === bookId);
    if (!book) return;
    
    document.getElementById('bookId').value = book.id;
    document.getElementById('bookTitle').value = book.title;
    document.getElementById('bookAuthor').value = book.author;
    document.getElementById('bookCategory').value = book.category;
    document.getElementById('bookPrice').value = book.price;
    document.getElementById('bookStock').value = book.stock;
    document.getElementById('bookDescription').value = book.description;
    document.getElementById('bookFormTitle').textContent = 'Edit Book';
    
    openModal('bookFormModal');
}

function deleteBook(bookId) {
    if (confirm('Are you sure you want to delete this book?')) {
        books = books.filter(b => b.id !== bookId);
        saveData();
        displayBooksTable();
        displayBooks(); // Update customer view as well
        updateAllCounters();
        alert('Book deleted!');
    }
}

function displaySalesTable() {
    const salesTable = document.getElementById('salesTable');
    
    let tableHTML = `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Customer</th>
                    <th>Book</th>
                    <th>Quantity</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    // Mark sales as viewed only if Sales tab is active/visible
    const isSalesTabActive = document.getElementById('salesManagementTab')?.classList.contains('active');
    if (isSalesTabActive) {
        markItemsAsViewed('sales', sales.map(s => s.id));
    }

    sales.forEach(sale => {
        const confirmButton = sale.status === 'pending' ? 
            `<button class=\"btn-confirm\" onclick=\"confirmOrder(${sale.id})\">Confirm</button>` : '';
        const shipButton = sale.status === 'processing' ? 
            `<button class=\"btn-ship\" onclick=\"shipOrder(${sale.id})\">Ship</button>` : '';
        const deliverButton = sale.status === 'shipped' ?
            `<button class=\"btn-deliver\" onclick=\"deliverOrder(${sale.id})\">Deliver</button>` : '';
        
        tableHTML += `
            <tr>
                <td>${sale.id}</td>
                <td>${sale.customerName}</td>
                <td>${sale.bookTitle}</td>
                <td>${sale.quantity}</td>
                <td>$${sale.totalPrice.toFixed(2)}</td>
                <td><span class="order-status status-${sale.status}">${sale.status}</span></td>
                <td>${formatDate(sale.date)}</td>
                <td class=\"action-buttons\">
                    ${confirmButton}
                    ${shipButton}
                    ${deliverButton}
                    <button class=\"btn-edit\" onclick=\"editSale(${sale.id})\">Edit</button>
                    <button class=\"btn-delete\" onclick=\"deleteSale(${sale.id})\">Delete</button>
                </td>
            </tr>
        `;
    });
    
    tableHTML += '</tbody></table>';
    salesTable.innerHTML = tableHTML;

    // Update counters after viewing (only meaningful if tab was active)
    if (isSalesTabActive) updateAllCounters();
}

function populateBookSelect() {
    const saleBookId = document.getElementById('saleBookId');
    saleBookId.innerHTML = '<option value="">Select a book</option>';
    
    books.forEach(book => {
        const option = document.createElement('option');
        option.value = book.id;
        option.textContent = `${book.title} - $${book.price.toFixed(2)}`;
        saleBookId.appendChild(option);
    });
}

function addSale() {
    const customerName = document.getElementById('customerName').value;
    const customerEmail = document.getElementById('customerEmail').value;
    const bookId = parseInt(document.getElementById('saleBookId').value);
    const quantity = parseInt(document.getElementById('saleQuantity').value);
    const status = document.getElementById('saleStatus').value;
    const saleId = document.getElementById('saleId').value;
    
    if (!customerName || !customerEmail || !bookId || !quantity) {
        alert('Please fill in all required fields');
        return;
    }
    
    const book = books.find(b => b.id === bookId);
    if (!book) {
        alert('Book not found');
        return;
    }
    
    if (saleId) {
        // Edit existing sale
        const saleIndex = sales.findIndex(s => s.id === parseInt(saleId));
        if (saleIndex !== -1) {
            const oldSale = sales[saleIndex];
            
            // Restore old stock
            const oldBook = books.find(b => b.id === oldSale.bookId);
            if (oldBook) {
                oldBook.stock += oldSale.quantity;
            }
            
            // Check new stock availability
            if (book.stock < quantity) {
                alert('Not enough stock available');
                return;
            }
            
            sales[saleIndex] = {
                ...sales[saleIndex],
                customerName,
                customerEmail,
                bookId,
                bookTitle: book.title,
                quantity,
                totalPrice: book.price * quantity,
                status
            };
            
            // Update stock
            book.stock -= quantity;

            // Notify customer of change in their order
            markOrderAsUnviewedForCustomer(customerEmail, sales[saleIndex].id);
        }
    } else {
        // Add new sale
        if (book.stock < quantity) {
            alert('Not enough stock available');
            return;
        }
        
        const newSale = {
            id: generateId(sales),
            customerName,
            customerEmail,
            bookId,
            bookTitle: book.title,
            quantity,
            totalPrice: book.price * quantity,
            status,
            date: new Date().toISOString()
        };
        sales.push(newSale);
        
        // Update stock
        book.stock -= quantity;
    }
    
    saveData();
    closeModal('saleFormModal');
    displaySalesTable();
    displayBooksTable(); // Update books table to show new stock
    updateAllCounters();
    alert(saleId ? 'Sale updated!' : 'Sale recorded!');
}

function editSale(saleId) {
    const sale = sales.find(s => s.id === saleId);
    if (!sale) return;
    
    populateBookSelect();
    
    document.getElementById('saleId').value = sale.id;
    document.getElementById('customerName').value = sale.customerName;
    document.getElementById('customerEmail').value = sale.customerEmail;
    document.getElementById('saleBookId').value = sale.bookId;
    document.getElementById('saleQuantity').value = sale.quantity;
    document.getElementById('saleStatus').value = sale.status;
    document.getElementById('saleFormTitle').textContent = 'Edit Sale';
    
    openModal('saleFormModal');
}

function deleteSale(saleId) {
    if (confirm('Are you sure you want to delete this sale?')) {
        const sale = sales.find(s => s.id === saleId);
        if (sale) {
            // Restore book stock
            const book = books.find(b => b.id === sale.bookId);
            if (book) {
                book.stock += sale.quantity;
            }
        }
        
        sales = sales.filter(s => s.id !== saleId);
        saveData();
        displaySalesTable();
        displayBooksTable(); // Update books table to show restored stock
        updateAllCounters();
        alert('Sale deleted!');
    }
}

function confirmOrder(saleId) {
    const sale = sales.find(s => s.id === saleId);
    if (!sale) return;
    
    if (confirm(`Confirm order #${saleId} for ${sale.customerName}?`)) {
        sale.status = 'processing';
        saveData();
        // Notify the customer that their order changed
        markOrderAsUnviewedForCustomer(sale.customerEmail, sale.id);
        displaySalesTable();
        updateAllCounters();
        alert('Order confirmed and moved to processing!');
    }
}

function shipOrder(saleId) {
    const sale = sales.find(s => s.id === saleId);
    if (!sale) return;
    
    if (confirm(`Ship order #${saleId} for ${sale.customerName}?`)) {
        sale.status = 'shipped';
        saveData();
        // Notify the customer that their order changed
        markOrderAsUnviewedForCustomer(sale.customerEmail, sale.id);
        displaySalesTable();
        updateAllCounters();
        alert('Order has been shipped!');
    }
}

function deliverOrder(saleId) {
    const sale = sales.find(s => s.id === saleId);
    if (!sale) return;
    
    if (confirm(`Mark order #${saleId} as delivered?`)) {
        sale.status = 'delivered';
        saveData();
        // Notify the customer that their order changed
        markOrderAsUnviewedForCustomer(sale.customerEmail, sale.id);
        displaySalesTable();
        updateAllCounters();
        alert('Order marked as delivered!');
    }
}

function displayAllReviews(ratingFilter = '') {
    const allReviewsList = document.getElementById('allReviewsList');
    allReviewsList.innerHTML = '';
    
    const allReviews = [];
    books.forEach(book => {
        book.reviews.forEach(review => {
            allReviews.push({
                ...review,
                bookTitle: book.title
            });
        });
    });
    
    let filteredReviews = allReviews;
    if (ratingFilter) {
        filteredReviews = allReviews.filter(review => review.rating === parseInt(ratingFilter));
    }
    
    if (filteredReviews.length === 0) {
        allReviewsList.innerHTML = '<p>No reviews found.</p>';
        return;
    }
    
    filteredReviews.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Mark reviews as viewed only if Reviews Management tab is active/visible
    const isAllReviewsTabActive = document.getElementById('reviewsManagementTab')?.classList.contains('active');
    if (isAllReviewsTabActive) {
        markItemsAsViewed('allReviews', filteredReviews.map(r => r.id));
    }

    filteredReviews.forEach(review => {
        const reviewCard = document.createElement('div');
        reviewCard.className = 'review-card';
        reviewCard.innerHTML = `
            <div class="review-header">
                <h3>${review.bookTitle}</h3>
                <div class="star-rating">${generateStars(review.rating)}</div>
            </div>
            <p><strong>Customer:</strong> ${review.customerName}</p>
            <p>${review.text}</p>
            <p><small>Reviewed on ${formatDate(review.date)}</small></p>
        `;
        allReviewsList.appendChild(reviewCard);
    });

    // Update counters after viewing (only meaningful if tab was active)
    if (isAllReviewsTabActive) updateAllCounters();
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is already logged in
    const savedUser = JSON.parse(localStorage.getItem('currentUser'));
    if (savedUser) {
        currentUser = savedUser;
        isLoggedIn = true;
        document.getElementById('welcomeText').textContent = `Welcome, ${currentUser.name}!`;
        document.getElementById('authSection').style.display = 'flex';
        
        if (currentUser.role === 'customer') {
            showSection('customerSection');
            document.getElementById('customerBtn').classList.add('active');
            displayBooks();
            updateAllCounters();
        } else {
            showSection('librarianSection');
            document.getElementById('librarianBtn').classList.add('active');
            displayBooksTable();
            displaySalesTable();
            displayAllReviews();
            updateAllCounters();
        }
    } else {
        showSection('loginSection');
        document.getElementById('authSection').style.display = 'none';
    }
    
    // Login form submission
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        if (login(username, password)) {
            document.getElementById('loginForm').reset();
        } else {
            alert('Invalid credentials. Please check username and password.');
        }
    });
    
    // Logout button
    document.getElementById('logoutBtn').addEventListener('click', logout);
    
    // Navigation event listeners
    document.getElementById('customerBtn').addEventListener('click', function() {
        if (!checkAuthAndRedirect()) return;
        if (currentUser.role !== 'customer') {
            alert('Access denied. Customer login required.');
            return;
        }
        document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
        this.classList.add('active');
        showSection('customerSection');
        displayBooks();
    });
    
    document.getElementById('librarianBtn').addEventListener('click', function() {
        if (!checkAuthAndRedirect()) return;
        if (currentUser.role !== 'librarian') {
            alert('Access denied. Librarian login required.');
            return;
        }
        document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
        this.classList.add('active');
        showSection('librarianSection');
        displayBooksTable();
        displaySalesTable();
        displayAllReviews();
    });
    
    // Customer tab navigation
    document.getElementById('browseBtn').addEventListener('click', function() {
        if (!checkAuthAndRedirect()) return;
        showTab('browseTab', 'customer-nav');
        displayBooks();
    });
    
    document.getElementById('ordersBtn').addEventListener('click', function() {
        if (!checkAuthAndRedirect()) return;
        showTab('ordersTab', 'customer-nav');
        displayCustomerOrders();
    });
    
    document.getElementById('reviewsBtn').addEventListener('click', function() {
        if (!checkAuthAndRedirect()) return;
        showTab('reviewsTab', 'customer-nav');
        displayCustomerReviews();
    });
    
    // Librarian tab navigation
    document.getElementById('booksManagementBtn').addEventListener('click', function() {
        if (!checkAuthAndRedirect()) return;
        showTab('booksManagementTab', 'librarian-nav');
        displayBooksTable();
    });
    
    document.getElementById('salesManagementBtn').addEventListener('click', function() {
        if (!checkAuthAndRedirect()) return;
        showTab('salesManagementTab', 'librarian-nav');
        displaySalesTable();
        populateBookSelect();
    });
    
    document.getElementById('reviewsManagementBtn').addEventListener('click', function() {
        if (!checkAuthAndRedirect()) return;
        showTab('reviewsManagementTab', 'librarian-nav');
        displayAllReviews();
    });
    
    // Search and filter event listeners
    document.getElementById('searchBtn').addEventListener('click', filterBooks);
    document.getElementById('searchInput').addEventListener('keyup', function(e) {
        if (e.key === 'Enter') filterBooks();
    });
    document.getElementById('categoryFilter').addEventListener('change', filterBooks);
    document.getElementById('sortBy').addEventListener('change', filterBooks);
    
    // Cart functionality
    document.querySelector('.cart-icon').addEventListener('click', function() {
        if (!checkAuthAndRedirect()) return;
        if (cart.length === 0) {
            alert('Cart is empty');
            return;
        }
        
        let cartDetails = 'Items in cart:\n\n';
        let total = 0;
        
        cart.forEach(item => {
            const book = books.find(b => b.id === item.bookId);
            if (book) {
                const itemTotal = book.price * item.quantity;
                cartDetails += `${book.title} x ${item.quantity} = $${itemTotal.toFixed(2)}\n`;
                total += itemTotal;
            }
        });
        
        cartDetails += `\nTotal: $${total.toFixed(2)}\n\nProceed with purchase?`;
        
        if (confirm(cartDetails)) {
            purchaseCart();
        }
    });
    
    // Order filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            const status = this.getAttribute('data-status');
            displayCustomerOrders(status);
        });
    });
    
    // Form submissions
    document.getElementById('bookForm').addEventListener('submit', function(e) {
        e.preventDefault();
        addBook();
    });
    
    document.getElementById('saleForm').addEventListener('submit', function(e) {
        e.preventDefault();
        addSale();
    });
    
    document.getElementById('reviewForm').addEventListener('submit', function(e) {
        e.preventDefault();
        submitReview();
    });
    
    // Modal event listeners
    document.getElementById('addBookBtn').addEventListener('click', function() {
        openModal('bookFormModal');
    });
    
    document.getElementById('addSaleBtn').addEventListener('click', function() {
        populateBookSelect();
        openModal('saleFormModal');
    });
    
    // Close modal when clicking the X
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            closeModal(modal.id);
        });
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            closeModal(e.target.id);
        }
    });
    
    // Review rating filter
    document.getElementById('reviewRatingFilter').addEventListener('change', function() {
        displayAllReviews(this.value);
    });
    
    // Initialize cart for logged in customer
    if (currentUser && currentUser.role === 'customer') {
        cart = cart.filter(item => item.customerEmail === currentUser.email);
        updateAllCounters();
    }
});
