// Constants
const LITERARY_QUOTES = [
    { text: "A reader lives a thousand lives before he dies.", author: "George R.R. Martin" },
    { text: "Books are a uniquely portable magic.", author: "Stephen King" },
    { text: "That's the thing about books. They let you travel without moving your feet.", author: "Jhumpa Lahiri" },
    { text: "So many books, so little time.", author: "Frank Zappa" },
    { text: "A room without books is like a body without a soul.", author: "Marcus Tullius Cicero" },
    { text: "Good friends, good books, and a sleepy conscience: this is the ideal life.", author: "Mark Twain" },
    { text: "There is no friend as loyal as a book.", author: "Ernest Hemingway" },
    { text: "If you only read the books that everyone else is reading, you can only think what everyone else is thinking.", author: "Haruki Murakami" },
    { text: "Books are the mirrors of the soul.", author: "Virginia Woolf" },
    { text: "I have always imagined that Paradise will be a kind of library.", author: "Jorge Luis Borges" },
    { text: "Reading is to the mind what exercise is to the body.", author: "Joseph Addison" },
    { text: "The only thing you absolutely have to know is the location of the library.", author: "Albert Einstein" },
    { text: "Books break the shackles of time, proof that humans can work magic.", author: "Carl Sagan" },
    { text: "A book is a dream that you hold in your hand.", author: "Neil Gaiman" },
    { text: "You can never get a cup of tea large enough or a book long enough to suit me.", author: "C.S. Lewis" }
];

const CATEGORIES = [
    "Fiction", "Fantasy", "Science Fiction", "Mystery", "Romance", 
    "Thriller", "Horror", "Historical Fiction", "Biography", "Self-Help"
];

const MOODS = [
    "Happy", "Adventurous", "Mysterious", "Romantic", "Thoughtful",
    "Inspiring", "Relaxing", "Exciting", "Educational", "Funny"
];

const MOOD_EMOJIS = {
    "Happy": "😊",
    "Adventurous": "🌟",
    "Mysterious": "🔍",
    "Romantic": "❤️",
    "Thoughtful": "🤔",
    "Inspiring": "✨",
    "Relaxing": "🌿",
    "Exciting": "🚀",
    "Educational": "📚",
    "Funny": "😄"
};

const CATEGORY_ICONS = {
    "Fiction": "📖",
    "Fantasy": "🐉",
    "Science Fiction": "🚀",
    "Mystery": "🔍",
    "Romance": "❤️",
    "Thriller": "😱",
    "Horror": "👻",
    "Historical Fiction": "⌛",
    "Biography": "👤",
    "Self-Help": "🌱"
};

const LANGUAGES = {
    "en": "English",
    "es": "Spanish",
    "fr": "French",
    "de": "German",
    "it": "Italian",
    "pt": "Portuguese",
    "ru": "Russian",
    "ja": "Japanese",
    "zh": "Chinese",
    "ko": "Korean"
};

// Book Service
const BookService = {
    API_KEY: 'AIzaSyCrUdJaAHlJJMmu75Qtk97zTGq8E_0A-PA', 
    BASE_URL: 'https://www.googleapis.com/books/v1/volumes',

    async searchBooks(query = '', startIndex = 0) {
        const searchQuery = query.trim() ? query : 'subject:fiction';
        const url = `${this.BASE_URL}?q=${encodeURIComponent(searchQuery)}&startIndex=${startIndex}&maxResults=20&key=${this.API_KEY}`;
        
        try {
            const response = await fetch(url);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error?.message || 'Failed to fetch books');
            }
            
            return {
                books: this.processBooks(data.items || []),
                totalItems: data.totalItems || 0
            };
        } catch (error) {
            console.error('Error fetching books:', error);
            throw error;
        }
    },
    
    processBooks(items) {
        return items.map(item => ({
            id: item.id,
            title: item.volumeInfo.title,
            authors: item.volumeInfo.authors || ['Unknown Author'],
            description: item.volumeInfo.description || 'No description available.',
            publishedDate: item.volumeInfo.publishedDate,
            pageCount: item.volumeInfo.pageCount,
            categories: item.volumeInfo.categories || [],
            language: item.volumeInfo.language,
            averageRating: item.volumeInfo.averageRating || 0,
            ratingsCount: item.volumeInfo.ratingsCount || 0,
            thumbnail: item.volumeInfo.imageLinks?.thumbnail || '/placeholder-book.png',
            publisher: item.volumeInfo.publisher,
            progress: 0
        }));
    }
};

// Book Viewer Component
const BookViewer = {
    viewer: null,
    isInitialized: false,
    scriptLoaded: false,
    onReadyCallback: null,

    init() {
        if (this.isInitialized) return Promise.resolve();
        return new Promise((resolve) => {
            if (this.scriptLoaded) {
                google.books.load();
                google.books.setOnLoadCallback(() => {
                    this.isInitialized = true;
                    resolve();
                });
                return;
            }
            const script = document.createElement('script');
            script.src = 'https://www.google.com/books/jsapi.js';
            script.async = true;
            script.defer = true;
            script.onload = () => {
                this.scriptLoaded = true;
                google.books.load();
                google.books.setOnLoadCallback(() => {
                    this.isInitialized = true;
                    resolve();
                });
            };
            document.head.appendChild(script);
        });
    },

    loadBook(bookId, containerId, onReady) {
        if (!this.isInitialized) {
            console.error('Google Books API not initialized');
            if (onReady) onReady(false);
            return;
        }
        try {
            this.destroy();
            const container = document.getElementById(containerId);
            if (!container) {
                console.error('Viewer container not found');
                if (onReady) onReady(false);
                return;
            }
            this.onReadyCallback = onReady;
            this.viewer = new google.books.DefaultViewer(container, {
                page: 1,
                zoom: 1,
                layout: 'fixed'
            });
            this.viewer.load(bookId, {
                success: () => {
                    if (this.onReadyCallback) this.onReadyCallback(true);
                    this.onReadyCallback = null;
                },
                error: (error) => {
                    console.error('Error loading book:', error);
                    if (this.onReadyCallback) this.onReadyCallback(false);
                    this.onReadyCallback = null;
                }
            });
        } catch (error) {
            console.error('Error in loadBook:', error);
            if (onReady) onReady(false);
            throw error;
        }
    },
    destroy() {
        if (this.viewer) {
            const container = document.getElementById('viewerCanvas');
            if (container) {
                container.innerHTML = '';
            }
            this.viewer = null;
        }
    }
};

// Initialize Three.js background
function initThreeBackground() {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('bg-canvas'), alpha: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.position.z = 5;
    
    // Create floating book models
    const books = [];
    for (let i = 0; i < 10; i++) {
        const geometry = new THREE.BoxGeometry(1, 1.5, 0.2);
        const material = new THREE.MeshBasicMaterial({ 
            color: new THREE.Color(`hsl(${Math.random() * 360}, 70%, 70%)`),
            transparent: true,
            opacity: 0.1
        });
        const book = new THREE.Mesh(geometry, material);
        
        book.position.x = (Math.random() - 0.5) * 10;
        book.position.y = (Math.random() - 0.5) * 10;
        book.position.z = (Math.random() - 0.5) * 5;
        book.rotation.x = Math.random() * Math.PI;
        book.rotation.y = Math.random() * Math.PI;
        
        scene.add(book);
        books.push({
            mesh: book,
            rotSpeed: (Math.random() - 0.5) * 0.01,
            floatSpeed: (Math.random() - 0.5) * 0.005
        });
    }
    
    // Animation loop
    function animate() {
        requestAnimationFrame(animate);
        
        books.forEach(book => {
            book.mesh.rotation.y += book.rotSpeed;
            book.mesh.position.y += Math.sin(Date.now() * book.floatSpeed) * 0.01;
        });
        
        renderer.render(scene, camera);
    }
    
    animate();
    
    // Handle window resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

// Main Alpine.js application
document.addEventListener('alpine:init', () => {
    Alpine.data('bookApp', () => ({
        darkMode: localStorage.getItem('darkMode') === 'true',
        books: [],
        favorites: JSON.parse(localStorage.getItem('favorites') || '[]'),
        readingProgress: JSON.parse(localStorage.getItem('readingProgress') || '{}'),
        readingStats: JSON.parse(localStorage.getItem('readingStats') || '{ "totalMinutes": 0 }'),
        searchQuery: '',
        selectedBook: null,
        showAIAssistant: false,
        showFavorites: false,
        notification: {
            show: false,
            type: '',
            title: '',
            message: ''
        },
        viewMode: 'grid',
        loading: false,
        loadingMore: false,
        hasMoreBooks: true,
        sortBy: 'relevance',
        selectedCategories: [],
        selectedMoods: [],
        readingMode: false,
        voiceControl: {
            listening: false,
            recognition: null
        },
        aiInput: '',
        bookViewer: null,
        isViewingBook: false,
        isLoadingBook: false,
        startIndex: 0,
        maxResults: 20,
        totalItems: 0,
        currentQuote: { text: '', author: '' },
        searchLoading: false,
        quoteInterval: null,
        quoteFade: true,
        
        // Categories and moods data
        categories: [
            'Fiction', 'Non-Fiction', 'Mystery', 'Science Fiction', 
            'Fantasy', 'Romance', 'Thriller', 'Biography',
            'History', 'Science', 'Technology', 'Self-Help'
        ],
        moods: [
            'Happy', 'Thoughtful', 'Mysterious', 'Adventurous',
            'Romantic', 'Inspiring', 'Relaxing', 'Educational'
        ],
        
        async init() {
            // Initialize the application
            this.initializeTheme();
            this.loadBooks();
            this.setupVoiceControl();
            initThreeBackground();
            
            // Preload Google Books API script
            this.bookViewer = BookViewer;
            this.bookViewer.init().catch(console.error);
            
            // Set up event listeners
            window.addEventListener('storage', this.handleStorageChange.bind(this));
            await this.fetchExternalQuote();
            if (this.quoteInterval) clearInterval(this.quoteInterval);
            this.quoteInterval = setInterval(() => {
                this.fetchExternalQuote();
            }, 5000); // update every 5 seconds
        },
        
        initializeTheme() {
            if (this.darkMode) {
                document.documentElement.classList.add('dark');
            }
        },
        
        toggleDarkMode() {
            this.darkMode = !this.darkMode;
            localStorage.setItem('darkMode', this.darkMode);
            document.documentElement.classList.toggle('dark');
        },
        
        async loadBooks(reset = true) {
            if (reset) {
                this.startIndex = 0;
                this.books = [];
                this.hasMoreBooks = true;
            }
            this.loading = reset;
            this.loadingMore = !reset;
            try {
                const query = this.searchQuery.trim() ? this.searchQuery : 'subject:fiction';
                const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&startIndex=${this.startIndex}&maxResults=${this.maxResults}`;
                const response = await fetch(url);
                const data = await response.json();

                const newBooks = (data.items || [])
                  .filter(book => book.id && book.accessInfo && book.accessInfo.viewability && book.accessInfo.viewability !== 'NO_PAGES')
                  .map(book => ({
                    id: book.id,
                    title: book.volumeInfo.title,
                    authors: book.volumeInfo.authors || ['Unknown Author'],
                    description: book.volumeInfo.description || 'No description available',
                    coverImage: book.volumeInfo.imageLinks?.thumbnail || 'placeholder.jpg',
                    categories: book.volumeInfo.categories || [],
                    averageRating: book.volumeInfo.averageRating || 0,
                    ratingsCount: book.volumeInfo.ratingsCount || 0,
                    publishedDate: book.volumeInfo.publishedDate,
                    pageCount: book.volumeInfo.pageCount,
                    language: book.volumeInfo.language,
                    publisher: book.volumeInfo.publisher,
                    progress: this.readingProgress[book.id] || 0
                  }));

                if (reset) {
                    this.books = newBooks;
                } else {
                    this.books = [...this.books, ...newBooks];
                }
                this.totalItems = data.totalItems || 0;
                this.hasMoreBooks = this.books.length < this.totalItems;
            } catch (error) {
                console.error('Error loading books:', error);
                this.showNotification('error', 'Error', 'Failed to load books. Please try again.');
            } finally {
                this.loading = false;
                this.loadingMore = false;
            }
        },
        
        async loadMoreBooks() {
            if (this.loadingMore || !this.hasMoreBooks) return;
            this.startIndex += this.maxResults;
            await this.loadBooks(false);
        },
        
        toggleFavorite(book) {
            const index = this.favorites.findIndex(f => f.id === book.id);
            if (index === -1) {
                this.favorites.push(book);
                this.showNotification('success', 'Added to Favorites', `${book.title} has been added to your favorites.`);
            } else {
                this.favorites.splice(index, 1);
                this.showNotification('info', 'Removed from Favorites', `${book.title} has been removed from your favorites.`);
            }
            localStorage.setItem('favorites', JSON.stringify(this.favorites));
        },
        
        async startReading(book) {
            if (this.isLoadingBook) return;
            try {
                this.isLoadingBook = true;
                this.showNotification('info', 'Loading', 'Preparing the book viewer...');
                this.isViewingBook = true;
                this.selectedBook = book;
                if (!this.readingProgress[book.id]) {
                    this.readingProgress[book.id] = 0;
                }
                localStorage.setItem('readingProgress', JSON.stringify(this.readingProgress));
                this.updateReadingStats();
                if (!this.bookViewer.isInitialized) {
                    await this.bookViewer.init();
                }
                this.bookViewer.loadBook(book.id, 'viewerCanvas', (success) => {
                    if (success) {
                        this.showNotification('success', 'Book Loaded', 'The book is ready to read.');
                    } else {
                        this.showNotification('error', 'Error', 'Failed to load the book. Please try again.');
                        this.isViewingBook = false;
                        this.selectedBook = null;
                    }
                });
            } catch (error) {
                console.error('Error starting book:', error);
                this.showNotification('error', 'Error', 'Failed to load the book. Please try again.');
                this.isViewingBook = false;
                this.selectedBook = null;
            } finally {
                this.isLoadingBook = false;
            }
        },
        
        updateReadingStats() {
            // Update total reading time
            this.readingStats.totalMinutes += 1;
            localStorage.setItem('readingStats', JSON.stringify(this.readingStats));
        },
        
        getReadingProgress() {
            if (!this.selectedBook) return 0;
            return this.readingProgress[this.selectedBook.id] || 0;
        },
        
        showNotification(type, title, message) {
            this.notification = {
                show: true,
                type,
                title,
                message
            };
            
            setTimeout(() => {
                this.notification.show = false;
            }, 3000);
        },
        
        setupVoiceControl() {
            if ('webkitSpeechRecognition' in window) {
                this.voiceControl.recognition = new webkitSpeechRecognition();
                this.voiceControl.recognition.continuous = false;
                this.voiceControl.recognition.interimResults = false;
                
                this.voiceControl.recognition.onresult = (event) => {
                    const transcript = event.results[0][0].transcript;
                    this.searchQuery = transcript;
                    this.handleSearch();
                };
                
                this.voiceControl.recognition.onend = () => {
                    this.voiceControl.listening = false;
                };
            }
        },
        
        toggleVoiceSearch() {
            if (!this.voiceControl.recognition) {
                this.showNotification('error', 'Not Supported', 'Voice search is not supported in your browser.');
                return;
            }
            
            if (this.voiceControl.listening) {
                this.voiceControl.recognition.stop();
            } else {
                this.voiceControl.recognition.start();
                this.voiceControl.listening = true;
            }
        },
        
        handleSearch: debounce(function() {
            this.loadBooks(true);
        }, 300),
        
        sortBooks() {
            switch (this.sortBy) {
                case 'rating':
                    this.books.sort((a, b) => b.averageRating - a.averageRating);
                    break;
                case 'newest':
                    this.books.sort((a, b) => new Date(b.publishedDate) - new Date(a.publishedDate));
                    break;
                case 'title':
                    this.books.sort((a, b) => a.title.localeCompare(b.title));
                    break;
                case 'author':
                    this.books.sort((a, b) => a.authors[0].localeCompare(b.authors[0]));
                    break;
                default:
                    // Keep original order for relevance
                    break;
            }
        },
        
        toggleCategoryFilter(category) {
            const index = this.selectedCategories.indexOf(category);
            if (index === -1) {
                this.selectedCategories.push(category);
            } else {
                this.selectedCategories.splice(index, 1);
            }
            this.loadBooks();
        },
        
        toggleMoodFilter(mood) {
            const index = this.selectedMoods.indexOf(mood);
            if (index === -1) {
                this.selectedMoods.push(mood);
            } else {
                this.selectedMoods.splice(index, 1);
            }
            this.loadBooks();
        },
        
        clearFilters() {
            this.selectedCategories = [];
            this.selectedMoods = [];
            this.searchQuery = '';
            this.loadBooks();
        },
        
        getMoodEmoji(mood) {
            const emojis = {
                'Happy': '😊',
                'Thoughtful': '🤔',
                'Mysterious': '🔍',
                'Adventurous': '🌟',
                'Romantic': '💖',
                'Inspiring': '✨',
                'Relaxing': '🌿',
                'Educational': '📚'
            };
            return emojis[mood] || '📖';
        },
        
        getCategoryIcon(category) {
            const icons = {
                'Fiction': '📖',
                'Non-Fiction': '📚',
                'Mystery': '🔍',
                'Science Fiction': '🚀',
                'Fantasy': '🐉',
                'Romance': '💝',
                'Thriller': '😱',
                'Biography': '👤',
                'History': '⌛',
                'Science': '🔬',
                'Technology': '💻',
                'Self-Help': '🌱'
            };
            return icons[category] || '📚';
        },
        
        getBookCover(book) {
            return book.coverImage || 'placeholder.jpg';
        },
        
        getBookAuthors(book) {
            return book.authors.join(', ');
        },
        
        getBookCategories(book) {
            return book.categories || ['Uncategorized'];
        },
        
        handleImageError(event) {
            event.target.src = 'placeholder.jpg';
        },
        
        formatDescription(description) {
            if (!description) return 'No description available.';
            return description.replace(/\n/g, '<br>');
        },
        
        closeBookPreview() {
            if (this.bookViewer) {
                this.bookViewer.destroy();
            }
            this.selectedBook = null;
            this.isViewingBook = false;
        },
        
        rateBook(book, rating) {
            book.userRating = rating;
            this.showNotification('success', 'Rating Saved', `You rated "${book.title}" ${rating} stars.`);
        },
        
        handleStorageChange(event) {
            if (event.key === 'favorites') {
                this.favorites = JSON.parse(event.newValue || '[]');
            } else if (event.key === 'readingProgress') {
                this.readingProgress = JSON.parse(event.newValue || '{}');
            } else if (event.key === 'readingStats') {
                this.readingStats = JSON.parse(event.newValue || '{ "totalMinutes": 0 }');
            }
        },
        
        // Computed properties
        get displayedBooks() {
            let filtered = this.showFavorites ? this.favorites : this.books;
            
            if (this.searchQuery) {
                const query = this.searchQuery.toLowerCase();
                filtered = filtered.filter(book => 
                    book.title.toLowerCase().includes(query) ||
                    book.authors.some(author => author.toLowerCase().includes(query)) ||
                    (book.description && book.description.toLowerCase().includes(query))
                );
            }
            
            if (this.selectedCategories.length) {
                filtered = filtered.filter(book =>
                    book.categories.some(cat => this.selectedCategories.includes(cat))
                );
            }
            
            return filtered;
        },
        
        openBookPreview(book) {
            console.log('openBookPreview called', book);
            this.startReading(book);
        },
        
        getLanguageName(langCode) {
            if (!langCode) return '';
            return LANGUAGES[langCode] || langCode;
        },
        
        get booksAvailable() {
            return this.books.length;
        },
        get favoritesCount() {
            return this.favorites.length;
        },
        async fetchExternalQuote() {
            this.quoteFade = false;
            setTimeout(async () => {
                try {
                    const res = await fetch('https://api.quotable.io/random');
                    const data = await res.json();
                    this.currentQuote = { text: data.content, author: data.author };
                } catch (e) {
                    const idx = Math.floor(Math.random() * LITERARY_QUOTES.length);
                    this.currentQuote = LITERARY_QUOTES[idx];
                }
                this.quoteFade = true;
            }, 300); // fade out before updating
        }
    }));
    // Make showNotification globally accessible for $root.showNotification
    window.showNotification = function(type, title, message) {
        const root = document.querySelector('[x-data]');
        if (root && root.__x) {
            root.__x.$data.showNotification(type, title, message);
        }
    };
});

// Utility function for debouncing
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func.apply(this, args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
} 