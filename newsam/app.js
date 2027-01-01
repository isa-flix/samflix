let current = {
    provider: "vidsrcme" // default provider
};

/* PROVIDER URL BUILDER */
function getProviderURL(s, season, episode) {
    switch (current.provider) {
/* some more servers
        https://vidlink.pro
        https://embed.su/embed/tv/{id}/{s}/{e}
        https://autoembed.cc/tv/tmdb/{id}-{s}-{e}
  
        */
        case "vidsrcme":
            return `https://vidsrc.me/embed/tv?tmdb=${s.tmdb_id}&season=${season}&episode=${episode}`;

/*google servers*/

case "vidlink":
    return `https://vidlink.pro{s.tmdb_id}/${season}/${episode}`;

case "embedsu":
    return `https://embed.su{s.tmdb_id}/${season}/${episode}`;

case "autoembed":
    return `https://autoembed.cc{s.tmdb_id}-${season}-${episode}`;

case "multiembed":
    return `https://multiembed.mov{s.tmdb_id}&tmdb=1&s=${season}&e=${episode}`;

case "2embed":
    return `https://2embed.cc{s.tmdb_id}&s=${season}&e=${episode}`;

case "vidsrccc":
    return `https://vidsrc.cc{s.tmdb_id}/${season}/${episode}`;

case "vidsrcto":
    return `https://vidsrc.to{s.tmdb_id}/${season}/${episode}`;

case "vidsrcembed":
    return `https://vidsrc-embed.su{s.tmdb_id}/${season}/${episode}`;


            
        case "vidsrcpro":
            return `https://vidsrc.pro/embed/tv?tmdb=${s.tmdb_id}&season=${season}&episode=${episode}`;

            
     
        case "flixhq":
            return `https://flixhq.to/embed/tv?tmdb=${s.tmdb_id}&season=${season}&episode=${episode}`;

        default:
            return "";
    }
}

/* AUTO FALLBACK */
function autoFallback() {
    const providers = [
        "vidsrcme", "2embed", "flixhq", "vidlink", "embedsu","autoembed","multiembed","vidsrccc", "vidsrcto", "vidsrcembed"
    ];
    let index = providers.indexOf(current.provider);

    if (index < providers.length - 1) {
        current.provider = providers[index + 1];
        playEpisode(current.season, current.episode);
    }
}

/* CHANGE PROVIDER */
function changeProvider(p) {
    current.provider = p;
    playEpisode(current.season, current.episode);
}

/* HOME 
function showSeries() {
    const html = `
        <div class="grid">
            ${seriesList.map(s => `
                <div class="card" onclick="openSeries('${s.id}')">
                    <img src="${s.img}">
                    <p>${s.title}</p>
                </div>
            `).join("")}
        </div>
    `;
    document.getElementById("app").innerHTML = html;
}

*/
/* SEARCH HANDLER */
function handleSearch(query) {
    showSeries(query);
}

/* HOME WITH CATEGORIES & LIVE SEARCH */
function showSeries(filter = "") {
    const query = filter.trim().toLowerCase();

    // Clear input when returning via "Back" button
    if (!query) {
        const searchEl = document.getElementById("searchInput");
        if (searchEl && searchEl.value !== "") searchEl.value = "";
    }

    const filteredList = query
        ? seriesList.filter(s =>
            s.title.toLowerCase().includes(query) ||
            (s.category && s.category.toLowerCase().includes(query))
          )
        : seriesList;

    if (filteredList.length === 0) {
        document.getElementById("app").innerHTML = `
            <p class="no-results">No series found matching "${filter}".</p>
        `;
        return;
    }

    const categories = [...new Set(filteredList.map(s => s.category))];
    let html = "";

    categories.forEach(cat => {
        html += `<h2>${cat}</h2>`;
        html += `<div class="grid">`;

        filteredList
            .filter(s => s.category === cat)
            .forEach(s => {
                html += `
                    <div class="card" onclick="openSeries('${s.id}')">
                        <img src="${s.img}" alt="${s.title}">
                        <p>${s.title}</p>
                    </div>
                `;
            });

        html += `</div>`;
    });

    document.getElementById("app").innerHTML = html;
}

/* OPEN SERIES */
function openSeries(id) {
    const s = seriesList.find(x => x.id === id);

    current.id = id;
    current.season = 1;
    current.episode = 1;

    const saved = JSON.parse(localStorage.getItem(id));
    if (saved) current = saved;

    const seasonOptions = s.seasons.map(se => `
        <option value="${se.season}" ${se.season == current.season ? "selected" : ""}>
            Season ${se.season}
        </option>
    `).join("");

    const html = `
        <button onclick="showSeries()">⬅ Back</button>
        <h2>${s.title}</h2>

        <div class="controls">
            Season:
            <select onchange="changeSeason('${id}', this.value)">
                ${seasonOptions}
            </select>
        </div>

        <div class="controls">
            Provider:
            <select onchange="changeProvider(this.value)">
                <option value="vidsrcme">VidSrc.me</option>
                <option value="2embed">2Embed</option>
                <option value="flixhq">FlixHQ</option>
            </select>
        </div>

        <div id="episodes"></div>
        <div id="player"></div>
    `;

    document.getElementById("app").innerHTML = html;

    renderEpisodes(s);
    playEpisode(current.season, current.episode);
}

/* EPISODES */
function renderEpisodes(s) {
    const seasonData = s.seasons.find(x => x.season == current.season);

    const html = `
        <div class="episode-grid">
            ${Array.from({ length: seasonData.episodes }, (_, i) => {
                const ep = i + 1;
                const thumb = `https://image.tmdb.org/t/p/w300/${s.tmdb_id}_S${current.season}_E${ep}.jpg`;

                return `
                    <div class="ep-btn ${ep == current.episode ? "active" : ""}"
                        onclick="playEpisode(${current.season}, ${ep})">
                        <img src="${thumb}" onerror="this.style.display='none'">
                        S${current.season}E${ep}
                    </div>
                `;
            }).join("")}
        </div>
    `;

    document.getElementById("episodes").innerHTML = html;
}

/* CHANGE SEASON */
function changeSeason(id, season) {
    current.season = parseInt(season);
    current.episode = 1;

    const s = seriesList.find(x => x.id === id);
    renderEpisodes(s);
}

/* PLAY EPISODE */
function playEpisode(season, episode) {
    current.season = season;
    current.episode = episode;

    const s = seriesList.find(x => x.id === current.id);

    localStorage.setItem(current.id, JSON.stringify(current));

    renderEpisodes(s);

    const url = getProviderURL(s, season, episode);

    document.getElementById("player").innerHTML = `
        <iframe src="${url}" allowfullscreen onerror="autoFallback()"></iframe>
    `;

    document.getElementById("player").scrollIntoView({ behavior: "smooth" });
}

/* INIT */
showSeries();
