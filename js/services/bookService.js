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