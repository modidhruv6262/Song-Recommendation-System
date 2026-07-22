const searchInput = document.getElementById('searchInput');
const dropdown = document.getElementById('dropdown');
const resultsContainer = document.getElementById('resultsContainer');
const resultHeader = document.getElementById('resultHeader');
const statusMessage = document.getElementById('statusMessage');

let currentFocus = -1;

searchInput.addEventListener('input', async function(e) {
    const val = this.value;
    dropdown.innerHTML = '';
    currentFocus = -1;

    if (!val) {
        dropdown.style.display = 'none';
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
                searchInput.value = ''; 
            });
            dropdown.appendChild(div);
        });
    } else {
        dropdown.style.display = 'none';
    }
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
        } else if (searchInput.value) {
            fetchRecommendations(searchInput.value);
            dropdown.style.display = 'none';
            searchInput.value = '';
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
    resultsContainer.innerHTML = '';
    statusMessage.style.display = 'none';
    
    const response = await fetch(`/api/recommend?q=${encodeURIComponent(query)}`);
    const data = await response.json();

    if (data.status === 'exact') {
        resultHeader.innerText = "✨ Recommendation Queue";
        resultHeader.style.display = "block";
    } else if (data.status === 'nlp') {
        resultHeader.innerText = "🎧 Recommended Tracks";
        resultHeader.style.display = "block";
        statusMessage.innerText = `⚠️ No exact match found for '${data.query}'. Showing semantic matches instead.`;
        statusMessage.className = "status-message status-warning";
        statusMessage.style.display = "block";
    } else {
        resultHeader.style.display = "none";
        statusMessage.innerText = "Could not find any musical recommendations matching those specific keywords.";
        statusMessage.className = "status-message status-info";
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
                <div class="song-artist">🎵 ${song.artist}</div>
            </div>
        `;
        resultsContainer.appendChild(card);
    });
}