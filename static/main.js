document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    const clearBtn = document.getElementById('clearSearch');
    const dropdown = document.getElementById('dropdown');
    
    const resultsContainer = document.getElementById('resultsContainer');
    const resultHeader = document.getElementById('resultHeader');
    const statusMessage = document.getElementById('statusMessage');
    
    const homeGrid = document.getElementById('homeGrid');
    const loadingIndicator = document.getElementById('loadingIndicator');

    let currentPage = 1;
    let isLoading = false;
    let hasNextPage = true;

    async function loadSongs() {
        if (isLoading || !hasNextPage) return;
        
        isLoading = true;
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
            if (!hasNextPage) {
                loadingIndicator.innerText = "No more tracks to load.";
            }
        }
    }

    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && homeGrid.style.display !== 'none') {
            loadSongs();
        }
    }, {
        rootMargin: '100px'
    });

    observer.observe(loadingIndicator);
    loadSongs(); 

    function showSearchResults() {
        homeGrid.style.display = 'none';
        loadingIndicator.style.display = 'none';
        resultsContainer.style.display = 'grid'; 
    }

    function showHomeGrid() {
        resultsContainer.style.display = 'none';
        resultHeader.style.display = 'none';
        statusMessage.style.display = 'none';
        
        homeGrid.style.display = 'grid'; 
        if (hasNextPage) {
            loadingIndicator.style.display = 'block';
        }
    }

    let currentFocus = -1;

    searchInput.addEventListener('input', async function(e) {
        const val = this.value.trim();
        dropdown.innerHTML = '';
        currentFocus = -1;

        if (val.length > 0) {
            clearBtn.style.display = 'block';
        } else {
            clearBtn.style.display = 'none';
            showHomeGrid(); 
            return;
        }

        const response = await fetch(`/api/suggestions?q=${encodeURIComponent(val)}`);
        const suggestions = await response.json();

        if (suggestions.length > 0) {
            dropdown.style.display = 'block';
            suggestions.forEach(sug => {
                const div = document.createElement('div');
                div.className = 'dropdown-item';
                div.innerText = sug;
                div.addEventListener('click', function() {
                    fetchRecommendations(sug);
                    dropdown.style.display = 'none';
                    searchInput.value = sug.replace("Search for: ", ""); 
                });
                dropdown.appendChild(div);
            });
        } else {
            dropdown.style.display = 'none';
        }
    });

    clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        clearBtn.style.display = 'none';
        dropdown.style.display = 'none';
        showHomeGrid();
    });

    searchInput.addEventListener('keydown', function(e) {
        let items = dropdown.getElementsByClassName('dropdown-item');
        if (e.key === "ArrowDown") {
            currentFocus++;
            addActive(items);
        } else if (e.key === "ArrowUp") {
            currentFocus--;
            addActive(items);
        } else if (e.key === "Enter") {
            e.preventDefault();
            if (currentFocus > -1 && items.length > 0) {
                items[currentFocus].click();
            } else if (searchInput.value.trim()) {
                fetchRecommendations(searchInput.value);
                dropdown.style.display = 'none';
            }
        }
    });

    function addActive(items) {
        if (!items || items.length === 0) return false;
        removeActive(items);
        if (currentFocus >= items.length) currentFocus = 0;
        if (currentFocus < 0) currentFocus = (items.length - 1);
        items[currentFocus].classList.add("active");
        items[currentFocus].scrollIntoView({ block: 'nearest' });
    }

    function removeActive(items) {
        for (let i = 0; i < items.length; i++) {
            items[i].classList.remove("active");
        }
    }

    async function fetchRecommendations(query) {
        showSearchResults();
        
        resultsContainer.innerHTML = '';
        statusMessage.style.display = 'none';
        resultHeader.style.display = 'none';
        
        const response = await fetch(`/api/recommend?q=${encodeURIComponent(query)}`);
        const data = await response.json();

        if (data.status === 'exact') {
            resultHeader.innerText = "✨ Recommendation Queue";
            resultHeader.style.display = "block";
        } else if (data.status === 'nlp') {
            resultHeader.innerText = "🎧 Recommended Tracks";
            resultHeader.style.display = "block";
            statusMessage.innerText = `⚠️ No exact match found for '${data.query}'. Showing semantic matches instead.`;
            statusMessage.style.display = "block";
        } else {
            statusMessage.innerText = "Could not find any musical recommendations matching those specific keywords.";
            statusMessage.style.display = "block";
            return;
        }

        data.results.forEach(song => {
            const card = document.createElement('div');
            card.className = 'song-card';

            let imgHtml = '';
            if (song.thumbnail) {
                imgHtml = `<img src="${song.thumbnail}" class="song-thumbnail" alt="thumbnail">`;
            }

            let badgeHtml = song.is_searched ? `<span class="badge">Searched</span>` : '';

            card.innerHTML = `
                ${imgHtml}
                <div class="song-info">
                    <div class="song-title">${song.song_name} ${badgeHtml}</div>
                    <div class="song-artist">🎤 ${song.artist}</div>
                    <div class="song-meta" style="margin-top: 12px;">
                        <span class="meta-tag">💿 ${song.album}</span>
                        <span class="meta-tag">🎸 ${song.genre}</span>
                        <span class="meta-tag">📅 ${song.release}</span>
                    </div>
                </div>
            `;
            resultsContainer.appendChild(card);
        });
    }
});