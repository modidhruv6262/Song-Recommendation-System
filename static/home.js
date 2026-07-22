document.addEventListener('DOMContentLoaded', () => {
    // 1. Redirect to search page when search box is clicked
    const homeSearchBox = document.getElementById('homeSearchBox');
    homeSearchBox.addEventListener('click', () => {
        window.location.href = '/search';
    });

    // 2. Infinite Scroll Implementation
    const homeGrid = document.getElementById('homeGrid');
    const loadingIndicator = document.getElementById('loadingIndicator');
    
    let currentPage = 1;
    let isLoading = false;
    let hasNextPage = true;

    // Fetch a batch of songs
    async function loadSongs() {
        if (isLoading || !hasNextPage) return;
        
        isLoading = true;
        
        // Force the indicator to be part of the physical layout so the observer can see it
        loadingIndicator.style.display = 'block';
        loadingIndicator.innerText = "Loading more tracks...";

        try {
            const response = await fetch(`/api/songs?page=${currentPage}&limit=20`);
            const data = await response.json();
            
            data.results.forEach(song => {
                const card = document.createElement('div');
                card.className = 'song-card';

                let imgHtml = song.thumbnail 
                    ? `<img src="${song.thumbnail}" class="song-thumbnail" alt="thumbnail">` 
                    : '';

                card.innerHTML = `
                    ${imgHtml}
                    <div class="song-info">
                        <div class="song-title">${song.song_name}</div>
                        <div class="song-artist">🎤 ${song.artist}</div>
                        <div class="song-meta" style="margin-top: 12px;">
                            <span class="meta-tag">💿 ${song.album}</span>
                            <span class="meta-tag">🎸 ${song.genre}</span>
                            <span class="meta-tag">📅 ${song.release}</span>
                        </div>
                    </div>
                `;
                homeGrid.appendChild(card);
            });

            hasNextPage = data.has_next;
            currentPage++;

        } catch (error) {
            console.error("Error loading songs:", error);
        } finally {
            isLoading = false;
            // If we are out of pages, update the text. 
            // We NO LONGER set display to 'none' here so the observer doesn't break.
            if (!hasNextPage) {
                loadingIndicator.innerText = "No more tracks to load.";
            }
        }
    }

    // Intersection Observer to detect when the user scrolls to the bottom
    const observer = new IntersectionObserver((entries) => {
        // If the invisible boundary hits the loading text, trigger the next load
        if (entries[0].isIntersecting) {
            loadSongs();
        }
    }, {
        rootMargin: '100px' // Start loading 100px before reaching the exact bottom for a smooth experience
    });

    // Start observing the loading indicator
    observer.observe(loadingIndicator);
    
    // Initial load
    loadSongs();
});