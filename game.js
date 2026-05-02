/* ==================================================
 * INSIDE BREACH: DATA BREACH DETECTIVE
 * 
 * A narrative-driven forensic investigation game where players
 * analyze digital evidence to identify an insider responsible
 * for a data breach.
 * 
 * GAME STATE SHAPE:
 * window.gameConfig = {
 *   caseTitle: string,
 *   companyName: string,
 *   breachType: string,
 *   suspects: Array<{id, name, role, assetId, background, motive, alibi}>,
 *   culpritId: string,
 *   evidence: Array<{id, type, category, title, content, significance, clueValue}>,
 *   settings: {hintsEnabled, difficultyLevel, boardBackgroundColor, evidenceCardColor, connectionLineColor}
 * }
 * ================================================== */

// ===== GAME STATE =====
// ===== ASSET MAP =====
const assets = {
  detective_board_background: {
    url: "https://d2oir5eh8rty2e.cloudfront.net/assets/images/detective_board_background_dc124e1e-f677-4ad8-9380-ebdca03c11df.webp",
    type: "image"
  },
  suspect_sarah_chen: {
    url: "media/medina.png",
    type: "image"
  },
  suspect_marcus_rodriguez: {
    url: "media/aydan.png",
    type: "image"
  },
suspect_jennifer_park: {
  url: "media/iznora.png",
  type: "image"
},
  suspect_david_kim: {
    url: "media/aqeef.png",
    type: "image"
  },

  evidence_card_frame: {
    url: "https://d2oir5eh8rty2e.cloudfront.net/assets/images/evidence_card_frame_09add52e-7f00-48d5-b1c3-767645d77744.webp",
    type: "image"
  },

  icon_email: {
    url: "https://d2oir5eh8rty2e.cloudfront.net/assets/images/icon_email_cf7698bf-4712-4d22-98f8-f332e6709dc4.webp",
    type: "image"
  },
  icon_server_log: {
    url: "https://d2oir5eh8rty2e.cloudfront.net/assets/images/icon_server_log_01f3060d-ef16-4a04-9e95-c3fd4112a930.webp",
    type: "image"
  },
  icon_file_access: {
    url: "https://d2oir5eh8rty2e.cloudfront.net/assets/images/icon_file_access_bfeaa2e1-7046-4fe4-88bf-8d2075d425e2.webp",
    type: "image"
  },
  icon_profile: {
    url: "https://d2oir5eh8rty2e.cloudfront.net/assets/images/icon_profile_b65b00c9-6e57-4fd4-b40b-9ef8d26143a9.webp",
    type: "image"
  },
  icon_folder: {
    url: "https://d2oir5eh8rty2e.cloudfront.net/assets/images/icon_folder_fe9417c5-4a1c-4689-b54c-c0219fec34e3.webp",
    type: "image"
  },

  push_pin_red: {
    url: "https://d2oir5eh8rty2e.cloudfront.net/assets/images/push_pin_red_718c8665-1224-4e45-af8d-5e1aa24184cb.webp",
    type: "image"
  },

  background_ambient: {
    url: "https://d2oir5eh8rty2e.cloudfront.net/assets/images/background_ambient_3d4c0d19-68af-436e-a26c-a0472f41e6f6.webp",
    type: "image"
  },

  // ===== SOUNDS =====
  sound_evidence_place: {
    url: "https://d2oir5eh8rty2e.cloudfront.net/assets/sounds/effect/sound_evidence_place_3105123d-3397-4bf5-aae6-e2bd0b109564.mp3",
    type: "audio"
  },
  sound_connection_draw: {
    url: "https://d2oir5eh8rty2e.cloudfront.net/assets/sounds/effect/sound_connection_draw_1de60f59-8723-439e-897f-13b8f6b22bd5.mp3",
    type: "audio"
  },
  sound_evidence_select: {
    url: "https://d2oir5eh8rty2e.cloudfront.net/assets/sounds/effect/sound_evidence_select_bcc5757f-6dd2-48a4-92a3-c0082da5f4b4.mp3",
    type: "audio"
  },
  sound_correct_accusation: {
    url: "https://d2oir5eh8rty2e.cloudfront.net/assets/sounds/effect/sound_correct_accusation_cc4f1b65-4a87-4f2c-8138-17bb2737b3ae.mp3",
    type: "audio"
  },
  sound_wrong_accusation: {
    url: "https://d2oir5eh8rty2e.cloudfront.net/assets/sounds/effect/sound_wrong_accusation_f1ddb916-5aaf-40c6-9f0d-268e8d5cab11.mp3",
    type: "audio"
  },
  music_investigation_ambient: {
    url: "https://d2oir5eh8rty2e.cloudfront.net/assets/sounds/effect/music_investigation_ambient_98404853-516d-4eb5-89cd-a8b939487b97.mp3",
    type: "audio"
  }
};


// ===== LIB FIX =====
const lib = {
  getAsset: (id) => assets[id] || null,
  log: console.log,
  showGameParameters: () => {}
};
let gameState = {
    currentView: 'briefing', // 'briefing', 'case-files', 'detective-board', 'resolution'
    viewedEvidence: new Set(),
    boardEvidence: [], // {evidenceId, x, y, element}
    connections: [], // {from: evidenceId, to: evidenceId}
    selectedSuspect: null,
    accusationReasoning: '',
    gameMode: 'play'
};

// ===== ASSET CACHE =====
const assetCache = {};
const audioContext = new (window.AudioContext || window.webkitAudioContext)();
const audioBuffers = {};

// ===== BOARD STATE =====
let boardState = {
    zoom: 1,
    panX: 0,
    panY: 0,
    isDragging: false,
    isPanning: false,
    draggedElement: null,
    dragOffsetX: 0,
    dragOffsetY: 0,
    connectionStart: null,
    lastTouchDistance: 0
};

// ===== PRELOAD ASSETS =====
function preloadAssets() {
    const assetIds = [
        'detective_board_background',
        'suspect_sarah_chen',
        'suspect_marcus_rodriguez',
        'suspect_jennifer_park',
        'suspect_david_kim',
        'evidence_card_frame',
        'icon_email',
        'icon_server_log',
        'icon_file_access',
        'icon_profile',
        'icon_folder',
        'push_pin_red',
        'background_ambient',
        'sound_evidence_place',
        'sound_connection_draw',
        'sound_evidence_select',
        'sound_correct_accusation',
        'sound_wrong_accusation',
        'music_investigation_ambient'
    ];

    const loadPromises = assetIds.map(id => {
        const assetInfo = lib.getAsset(id);
        if (!assetInfo) {
            lib.log(`Asset not found: ${id}`);
            return Promise.resolve();
        }

        if (assetInfo.type === 'audio') {
            return fetch(assetInfo.url)
                .then(response => response.arrayBuffer())
                .then(arrayBuffer => audioContext.decodeAudioData(arrayBuffer))
                .then(audioBuffer => {
                    audioBuffers[id] = audioBuffer;
                })
                .catch(err => lib.log(`Error loading audio ${id}: ${err}`));
        } else {
            return new Promise((resolve) => {
                const img = new Image();
                img.onload = () => {
                    assetCache[id] = img;
                    resolve();
                };
                img.onerror = () => {
                    lib.log(`Error loading image: ${id}`);
                    resolve();
                };
                img.src = assetInfo.url;
            });
        }
    });

    return Promise.all(loadPromises);
}

// ===== AUDIO FUNCTIONS =====
function playSound(soundId) {
    if (!audioBuffers[soundId]) return;
    
    const source = audioContext.createBufferSource();
    source.buffer = audioBuffers[soundId];
    source.connect(audioContext.destination);
    source.start(0);
}

let backgroundMusic = null;
function playBackgroundMusic() {
    if (backgroundMusic) return; // Already playing
    
    if (!audioBuffers['music_investigation_ambient']) return;
    
    backgroundMusic = audioContext.createBufferSource();
    backgroundMusic.buffer = audioBuffers['music_investigation_ambient'];
    backgroundMusic.loop = true;
    
    const gainNode = audioContext.createGain();
    gainNode.gain.value = 0.3; // Lower volume for background music
    
    backgroundMusic.connect(gainNode);
    gainNode.connect(audioContext.destination);
    backgroundMusic.start(0);
}

function stopBackgroundMusic() {
    if (backgroundMusic) {
        backgroundMusic.stop();
        backgroundMusic = null;
    }
}

// ===== UTILITY FUNCTIONS =====
function getEvidenceById(id) {
    return window.gameConfig.evidence.find(e => e.id === id);
}

function getSuspectById(id) {
    return window.gameConfig.suspects.find(s => s.id === id);
}

function getIconForEvidenceType(type) {
    const iconMap = {
        'email': 'icon_email',
        'server_log': 'icon_server_log',
        'file_access': 'icon_file_access',
        'profile': 'icon_profile'
    };
    return iconMap[type] || 'icon_file_access';
}

// ===== SCREEN MANAGEMENT =====
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    
    const screen = document.getElementById(screenId);
    if (screen) {
        screen.classList.add('active');
    }
    
    gameState.currentView = screenId.replace('-screen', '');
}

function showView(viewId) {
    document.querySelectorAll('.view-container').forEach(view => {
        view.classList.remove('active');
    });
    
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    const view = document.getElementById(viewId);
    if (view) {
        view.classList.add('active');
    }
    
    // Update active tab
    if (viewId === 'case-files-view') {
        document.getElementById('tab-case-files').classList.add('active');
    } else if (viewId === 'detective-board-view') {
        document.getElementById('tab-detective-board').classList.add('active');
    }
}

// ===== CASE FILES VIEW =====
function initializeCaseFiles() {
    const container = document.getElementById('case-files-content');
    container.innerHTML = '';
    
    // Group evidence by category
    const categories = {};
    window.gameConfig.evidence.forEach(evidence => {
        if (!categories[evidence.category]) {
            categories[evidence.category] = [];
        }
        categories[evidence.category].push(evidence);
    });
    
    // Create folders for each category
    Object.keys(categories).forEach(category => {
        const folder = createFolder(category, categories[category]);
        container.appendChild(folder);
    });
}

function createFolder(categoryName, evidenceList) {
    const folder = document.createElement('div');
    folder.className = 'folder';
    
    const header = document.createElement('div');
    header.className = 'folder-header';
    
    const icon = document.createElement('div');
    icon.className = 'folder-icon';
    const iconImg = document.createElement('img');
    iconImg.src = assetCache['icon_folder']?.src || '';
    icon.appendChild(iconImg);
    
    const title = document.createElement('div');
    title.className = 'folder-title';
    title.textContent = categoryName;
    
    const count = document.createElement('div');
    count.className = 'folder-count';
    count.textContent = `${evidenceList.length} items`;
    
    const toggle = document.createElement('div');
    toggle.className = 'folder-toggle';
    toggle.textContent = '▶';
    
    header.appendChild(icon);
    header.appendChild(title);
    header.appendChild(count);
    header.appendChild(toggle);
    
    const content = document.createElement('div');
    content.className = 'folder-content';
    
    evidenceList.forEach(evidence => {
        const item = createEvidenceItem(evidence);
        content.appendChild(item);
    });
    
    header.addEventListener('click', () => {
        folder.classList.toggle('open');
        playSound('sound_evidence_select');
    });
    
    folder.appendChild(header);
    folder.appendChild(content);
    
    return folder;
}

function createEvidenceItem(evidence) {
    const item = document.createElement('div');
    item.className = 'evidence-item';
    
    const icon = document.createElement('div');
    icon.className = 'evidence-icon';
    const iconImg = document.createElement('img');
    const iconAssetId = getIconForEvidenceType(evidence.type);
    iconImg.src = assetCache[iconAssetId]?.src || '';
    icon.appendChild(iconImg);
    
    const info = document.createElement('div');
    info.className = 'evidence-info';
    
    const title = document.createElement('div');
    title.className = 'evidence-title';
    title.textContent = evidence.title;
    
    const meta = document.createElement('div');
    meta.className = 'evidence-meta';
    meta.textContent = evidence.type.replace('_', ' ').toUpperCase();
    
    info.appendChild(title);
    info.appendChild(meta);
    
    item.appendChild(icon);
    item.appendChild(info);
    
    item.addEventListener('click', () => {
        openEvidenceViewer(evidence);
        gameState.viewedEvidence.add(evidence.id);
        playSound('sound_evidence_select');
    });
    
    return item;
}

// ===== EVIDENCE VIEWER =====
function openEvidenceViewer(evidence) {
    const modal = document.getElementById('evidence-viewer');
    const content = document.getElementById('evidence-viewer-content');
    
    content.innerHTML = '';
    
    const title = document.createElement('h2');
    title.textContent = evidence.title;
    content.appendChild(title);
    
    // Add metadata based on evidence type
    if (evidence.from) {
        const fromDetail = createEvidenceDetail('From', evidence.from);
        content.appendChild(fromDetail);
    }
    
    if (evidence.to) {
        const toDetail = createEvidenceDetail('To', evidence.to);
        content.appendChild(toDetail);
    }
    
    if (evidence.date) {
        const dateDetail = createEvidenceDetail('Date', evidence.date);
        content.appendChild(dateDetail);
    }
    
    if (evidence.timestamp) {
        const timestampDetail = createEvidenceDetail('Timestamp', evidence.timestamp);
        content.appendChild(timestampDetail);
    }
    
    // Content
    const contentDiv = document.createElement('div');
    contentDiv.className = 'evidence-content';
    contentDiv.textContent = evidence.content;
    content.appendChild(contentDiv);
    
    modal.classList.add('active');
}

function createEvidenceDetail(label, value) {
    const detail = document.createElement('div');
    detail.className = 'evidence-detail';
    
    const labelDiv = document.createElement('div');
    labelDiv.className = 'evidence-detail-label';
    labelDiv.textContent = label;
    
    const valueDiv = document.createElement('div');
    valueDiv.className = 'evidence-detail-value';
    valueDiv.textContent = value;
    
    detail.appendChild(labelDiv);
    detail.appendChild(valueDiv);
    
    return detail;
}

function closeEvidenceViewer() {
    const modal = document.getElementById('evidence-viewer');
    modal.classList.remove('active');
}

// ===== DETECTIVE BOARD =====
function initializeDetectiveBoard() {
    const canvas = document.getElementById('board-canvas');
    const container = document.getElementById('board-container');
    
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    
    // Set background
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = window.gameConfig.settings.boardBackgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw background texture if available
    if (assetCache['detective_board_background']) {
        const pattern = ctx.createPattern(assetCache['detective_board_background'], 'repeat');
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    
    // Initialize evidence sidebar
    initializeEvidenceSidebar();
    
    // On mobile, start with sidebar closed
    if (window.innerWidth <= 600) {
        const evidenceSidebar = document.getElementById('evidence-sidebar');
        if (evidenceSidebar) {
            evidenceSidebar.classList.remove('open');
        }
    }
    
    // Setup board controls
    setupBoardControls();
    
    // Setup canvas interactions
    setupCanvasInteractions();
}

function initializeEvidenceSidebar() {
    const list = document.getElementById('evidence-list');
    list.innerHTML = '';
    
    window.gameConfig.evidence.forEach(evidence => {
        const item = document.createElement('div');
        item.className = 'sidebar-evidence-item';
        item.dataset.evidenceId = evidence.id;
        
        const title = document.createElement('div');
        title.className = 'sidebar-evidence-title';
        title.textContent = evidence.title;
        
        const type = document.createElement('div');
        type.className = 'sidebar-evidence-type';
        type.textContent = evidence.type.replace('_', ' ');
        
        item.appendChild(title);
        item.appendChild(type);
        
        item.addEventListener('click', () => {
            if (!item.classList.contains('on-board')) {
                addEvidenceToBoard(evidence.id);
                item.classList.add('on-board');
                playSound('sound_evidence_place');
                
                // Close sidebar on mobile after adding evidence
                if (window.innerWidth <= 600) {
                    const evidenceSidebar = document.getElementById('evidence-sidebar');
                    if (evidenceSidebar) {
                        evidenceSidebar.classList.remove('open');
                    }
                }
            }
        });
        
        list.appendChild(item);
    });
}

function addEvidenceToBoard(evidenceId) {
    const evidence = getEvidenceById(evidenceId);
    if (!evidence) return;
    
    // Check if already on board
    if (gameState.boardEvidence.find(e => e.evidenceId === evidenceId)) {
        return;
    }
    
    const container = document.getElementById('board-evidence-container');
    const card = document.createElement('div');
    card.className = 'board-evidence-card';
    card.dataset.evidenceId = evidenceId;
    
    // Random initial position (avoiding edges)
    const x = 100 + Math.random() * (container.clientWidth - 300);
    const y = 100 + Math.random() * (container.clientHeight - 300);
    
    // Random slight rotation for natural look
    const rotation = (Math.random() - 0.5) * 6; // -3 to +3 degrees
    
    card.style.left = x + 'px';
    card.style.top = y + 'px';
    card.style.transform = `rotate(${rotation}deg)`;
    
    // Add pin
    const pin = document.createElement('div');
    pin.className = 'board-card-pin';
    const pinImg = document.createElement('img');
    pinImg.src = assetCache['push_pin_red']?.src || '';
    pin.appendChild(pinImg);
    card.appendChild(pin);
    
    // Add content
    const header = document.createElement('div');
    header.className = 'board-card-header';
    header.textContent = evidence.title;
    
    const type = document.createElement('div');
    type.className = 'board-card-type';
    type.textContent = evidence.type.replace('_', ' ');
    
    card.appendChild(header);
    card.appendChild(type);
    
    container.appendChild(card);
    
    gameState.boardEvidence.push({
        evidenceId: evidenceId,
        x: x,
        y: y,
        element: card
    });
    
    // Setup drag for this card
    setupCardDrag(card);
}

function setupCardDrag(card) {
    let startX, startY, initialX, initialY;
    const rotation = card.style.transform; // Preserve rotation
    
    const onStart = (clientX, clientY) => {
        if (boardState.isPanning) return;
        
        boardState.isDragging = true;
        boardState.draggedElement = card;
        
        const rect = card.getBoundingClientRect();
        startX = clientX;
        startY = clientY;
        initialX = rect.left;
        initialY = rect.top;
        
        card.classList.add('dragging');
    };
    
    const onMove = (clientX, clientY) => {
        if (!boardState.isDragging || boardState.draggedElement !== card) return;
        
        const dx = clientX - startX;
        const dy = clientY - startY;
        
        card.style.left = (initialX + dx) + 'px';
        card.style.top = (initialY + dy) + 'px';
        card.style.transform = rotation; // Maintain rotation
        
        // Update state
        const boardItem = gameState.boardEvidence.find(e => e.element === card);
        if (boardItem) {
            boardItem.x = parseFloat(card.style.left);
            boardItem.y = parseFloat(card.style.top);
        }
        
        // Redraw connections
        drawConnections();
    };
    
    const onEnd = () => {
        if (boardState.draggedElement === card) {
            boardState.isDragging = false;
            boardState.draggedElement = null;
            card.classList.remove('dragging');
        }
    };
    
    // Mouse events
    card.addEventListener('mousedown', (e) => {
        e.preventDefault();
        onStart(e.clientX, e.clientY);
    });
    
    document.addEventListener('mousemove', (e) => {
        onMove(e.clientX, e.clientY);
    });
    
    document.addEventListener('mouseup', onEnd);
    
    // Touch events
    card.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const touch = e.touches[0];
        onStart(touch.clientX, touch.clientY);
    });
    
    document.addEventListener('touchmove', (e) => {
        if (boardState.isDragging && boardState.draggedElement === card) {
            const touch = e.touches[0];
            onMove(touch.clientX, touch.clientY);
        }
    });
    
    document.addEventListener('touchend', onEnd);
    
    // Click handling for connections and viewing
    let lastTap = 0;
    card.addEventListener('click', (e) => {
        const now = Date.now();
        const evidenceId = card.dataset.evidenceId;
        
        // Double-click/tap to view evidence
        if (now - lastTap < 300) {
            const evidence = getEvidenceById(evidenceId);
            if (evidence) {
                openEvidenceViewer(evidence);
            }
            boardState.connectionStart = null;
            card.classList.remove('connection-mode');
        } else {
            // Single click for connection mode
            if (boardState.connectionStart === null) {
                // Start connection
                boardState.connectionStart = evidenceId;
                card.classList.add('connection-mode');
            } else if (boardState.connectionStart === evidenceId) {
                // Cancel connection
                boardState.connectionStart = null;
                card.classList.remove('connection-mode');
            } else {
                // Complete connection
                const fromId = boardState.connectionStart;
                const toId = evidenceId;
                
                // Check if connection already exists
                const exists = gameState.connections.some(c => 
                    (c.from === fromId && c.to === toId) || 
                    (c.from === toId && c.to === fromId)
                );
                
                if (!exists) {
                    gameState.connections.push({ from: fromId, to: toId });
                    drawConnections();
                    playSound('sound_connection_draw');
                }
                
                // Clear connection mode
                document.querySelectorAll('.board-evidence-card').forEach(c => {
                    c.classList.remove('connection-mode');
                });
                boardState.connectionStart = null;
            }
        }
        lastTap = now;
    });
}

function setupCanvasInteractions() {
    const canvas = document.getElementById('board-canvas');
    
    // Pan and connection drawing
    let startX, startY, startPanX, startPanY;
    let touchStartTime = 0;
    
    canvas.addEventListener('mousedown', (e) => {
        startX = e.clientX;
        startY = e.clientY;
        startPanX = boardState.panX;
        startPanY = boardState.panY;
        boardState.isPanning = true;
        touchStartTime = Date.now();
    });
    
    canvas.addEventListener('mousemove', (e) => {
        if (boardState.isPanning && !boardState.isDragging) {
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            boardState.panX = startPanX + dx;
            boardState.panY = startPanY + dy;
            drawConnections();
        }
    });
    
    canvas.addEventListener('mouseup', (e) => {
        const clickDuration = Date.now() - touchStartTime;
        
        // If it was a quick click (not a drag), check for connection deletion
        if (clickDuration < 200 && !boardState.isDragging) {
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            checkConnectionClick(x, y);
        }
        
        boardState.isPanning = false;
    });
    
    // Touch events for panning
    canvas.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
            const touch = e.touches[0];
            startX = touch.clientX;
            startY = touch.clientY;
            startPanX = boardState.panX;
            startPanY = boardState.panY;
            boardState.isPanning = true;
            touchStartTime = Date.now();
        } else if (e.touches.length === 2) {
            // Pinch zoom
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            boardState.lastTouchDistance = Math.sqrt(dx * dx + dy * dy);
        }
    });
    
    canvas.addEventListener('touchmove', (e) => {
        if (e.touches.length === 1 && boardState.isPanning && !boardState.isDragging) {
            const touch = e.touches[0];
            const dx = touch.clientX - startX;
            const dy = touch.clientY - startY;
            boardState.panX = startPanX + dx;
            boardState.panY = startPanY + dy;
            drawConnections();
        } else if (e.touches.length === 2) {
            // Pinch zoom
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (boardState.lastTouchDistance > 0) {
                const delta = distance - boardState.lastTouchDistance;
                boardState.zoom = Math.max(0.5, Math.min(2, boardState.zoom + delta * 0.01));
            }
            
            boardState.lastTouchDistance = distance;
        }
    });
    
    canvas.addEventListener('touchend', (e) => {
        const clickDuration = Date.now() - touchStartTime;
        
        // If it was a quick tap (not a drag), check for connection deletion
        if (clickDuration < 200 && !boardState.isDragging && e.changedTouches.length > 0) {
            const touch = e.changedTouches[0];
            const rect = canvas.getBoundingClientRect();
            const x = touch.clientX - rect.left;
            const y = touch.clientY - rect.top;
            checkConnectionClick(x, y);
        }
        
        boardState.isPanning = false;
        boardState.lastTouchDistance = 0;
    });
}

function checkConnectionClick(x, y) {
    // Check if click is near any connection line
    const threshold = 15; // pixels
    
    for (let i = gameState.connections.length - 1; i >= 0; i--) {
        const conn = gameState.connections[i];
        const fromItem = gameState.boardEvidence.find(e => e.evidenceId === conn.from);
        const toItem = gameState.boardEvidence.find(e => e.evidenceId === conn.to);
        
        if (fromItem && toItem) {
            const fromX = fromItem.x + 100;
            const fromY = fromItem.y + 60;
            const toX = toItem.x + 100;
            const toY = toItem.y + 60;
            
            // Calculate distance from point to line segment
            const distance = distanceToLineSegment(x, y, fromX, fromY, toX, toY);
            
            if (distance < threshold) {
                // Remove this connection
                gameState.connections.splice(i, 1);
                drawConnections();
                playSound('sound_evidence_select');
                return;
            }
        }
    }
}

function distanceToLineSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lengthSquared = dx * dx + dy * dy;
    
    if (lengthSquared === 0) {
        // Line segment is a point
        return Math.sqrt((px - x1) * (px - x1) + (py - y1) * (py - y1));
    }
    
    // Calculate projection of point onto line
    let t = ((px - x1) * dx + (py - y1) * dy) / lengthSquared;
    t = Math.max(0, Math.min(1, t));
    
    const projX = x1 + t * dx;
    const projY = y1 + t * dy;
    
    return Math.sqrt((px - projX) * (px - projX) + (py - projY) * (py - projY));
}

function drawConnections() {
    const canvas = document.getElementById('board-canvas');
    const ctx = canvas.getContext('2d');
    
    // Clear and redraw background
    ctx.fillStyle = window.gameConfig.settings.boardBackgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    if (assetCache['detective_board_background']) {
        const pattern = ctx.createPattern(assetCache['detective_board_background'], 'repeat');
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    
    // Draw connections with shadow for depth
    ctx.strokeStyle = window.gameConfig.settings.connectionLineColor;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    
    gameState.connections.forEach(conn => {
        const fromItem = gameState.boardEvidence.find(e => e.evidenceId === conn.from);
        const toItem = gameState.boardEvidence.find(e => e.evidenceId === conn.to);
        
        if (fromItem && toItem) {
            const fromX = fromItem.x + 100; // Center of card (200px width / 2)
            const fromY = fromItem.y + 60;
            const toX = toItem.x + 100;
            const toY = toItem.y + 60;
            
            ctx.beginPath();
            ctx.moveTo(fromX, fromY);
            ctx.lineTo(toX, toY);
            ctx.stroke();
        }
    });
    
    // Reset shadow
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
}

function setupBoardControls() {
    document.getElementById('clear-board-btn').addEventListener('click', () => {
        // Only clear if there's something on the board
        if (gameState.boardEvidence.length > 0) {
            clearBoard();
            playSound('sound_evidence_select');
        }
    });
    
    document.getElementById('zoom-in-btn').addEventListener('click', () => {
        boardState.zoom = Math.min(2, boardState.zoom + 0.2);
        applyZoom();
    });
    
    document.getElementById('zoom-out-btn').addEventListener('click', () => {
        boardState.zoom = Math.max(0.5, boardState.zoom - 0.2);
        applyZoom();
    });
}

function applyZoom() {
    const container = document.getElementById('board-evidence-container');
    container.style.transform = `scale(${boardState.zoom})`;
}

function clearBoard() {
    gameState.boardEvidence = [];
    gameState.connections = [];
    
    const container = document.getElementById('board-evidence-container');
    container.innerHTML = '';
    
    // Reset sidebar items
    document.querySelectorAll('.sidebar-evidence-item').forEach(item => {
        item.classList.remove('on-board');
    });
    
    drawConnections();
}

// ===== ACCUSATION SYSTEM =====
function openAccusationModal() {
    const modal = document.getElementById('accusation-modal');
    const suspectSelection = document.getElementById('suspect-selection');
    
    suspectSelection.innerHTML = '';
    
    window.gameConfig.suspects.forEach(suspect => {
        const card = createSuspectCard(suspect);
        suspectSelection.appendChild(card);
    });
    
    modal.classList.add('active');
}

function createSuspectCard(suspect) {
    const card = document.createElement('div');
    card.className = 'suspect-card';
    card.dataset.suspectId = suspect.id;
    
    const portrait = document.createElement('div');
    portrait.className = 'suspect-portrait';
    const img = document.createElement('img');
    img.src = assetCache[suspect.assetId]?.src || '';
    portrait.appendChild(img);
    
    const name = document.createElement('div');
    name.className = 'suspect-name';
    name.textContent = suspect.name;
    
    const role = document.createElement('div');
    role.className = 'suspect-role';
    role.textContent = suspect.role;
    
    card.appendChild(portrait);
    card.appendChild(name);
    card.appendChild(role);
    
    card.addEventListener('click', () => {
        document.querySelectorAll('.suspect-card').forEach(c => {
            c.classList.remove('selected');
        });
        card.classList.add('selected');
        gameState.selectedSuspect = suspect.id;
        updateSubmitButton();
        playSound('sound_evidence_select');
    });
    
    return card;
}

function updateSubmitButton() {
    const btn = document.getElementById('submit-final-accusation');
    const reasoning = document.getElementById('accusation-reasoning').value.trim();
    
    if (gameState.selectedSuspect && reasoning.length > 20) {
        btn.disabled = false;
    } else {
        btn.disabled = true;
    }
}

function closeAccusationModal() {
    const modal = document.getElementById('accusation-modal');
    modal.classList.remove('active');
}

function submitAccusation() {
    const reasoning = document.getElementById('accusation-reasoning').value.trim();
    gameState.accusationReasoning = reasoning;
    
    closeAccusationModal();
    
    // Check if correct
    const isCorrect = gameState.selectedSuspect === window.gameConfig.culpritId;
    
    showResolution(isCorrect);
}

// ===== RESOLUTION =====
function showResolution(isCorrect) {
    stopBackgroundMusic();
    
    const resultDiv = document.getElementById('resolution-result');
    const explanationDiv = document.getElementById('resolution-explanation');
    
    resultDiv.innerHTML = '';
    explanationDiv.innerHTML = '';
    
    if (isCorrect) {
        playSound('sound_correct_accusation');
        
        const resultTitle = document.createElement('div');
        resultTitle.className = 'result-correct';
        resultTitle.textContent = 'CASE SOLVED!';
        
        const resultMessage = document.createElement('div');
        resultMessage.className = 'result-message';
        resultMessage.textContent = 'Excellent work, detective. You correctly identified the insider and built a solid case.';
        
        resultDiv.appendChild(resultTitle);
        resultDiv.appendChild(resultMessage);
    } else {
        playSound('sound_wrong_accusation');
        
        const resultTitle = document.createElement('div');
        resultTitle.className = 'result-wrong';
        resultTitle.textContent = 'CASE UNSOLVED';
        
        const resultMessage = document.createElement('div');
        resultMessage.className = 'result-message';
        resultMessage.textContent = 'Your accusation was incorrect. Review the evidence more carefully.';
        
        resultDiv.appendChild(resultTitle);
        resultDiv.appendChild(resultMessage);
    }
    
    // Show explanation
    const culprit = getSuspectById(window.gameConfig.culpritId);
    
    const explanationSection = document.createElement('div');
    explanationSection.className = 'explanation-section';
    
    const title = document.createElement('h3');
    title.textContent = 'What Really Happened';
    explanationSection.appendChild(title);
    
    const culpritPara = document.createElement('p');
    culpritPara.innerHTML = `<strong>${culprit.name}</strong> (${culprit.role}) was responsible for the data breach.`;
    explanationSection.appendChild(culpritPara);
    
    const motivesPara = document.createElement('p');
    motivesPara.textContent = culprit.background;
    explanationSection.appendChild(motivesPara);
    
    // Evidence trail
    const trail = document.createElement('div');
    trail.className = 'evidence-trail';
    
    const trailTitle = document.createElement('h4');
    trailTitle.textContent = 'Key Evidence:';
    trail.appendChild(trailTitle);
    
    const trailList = document.createElement('ul');
    
    // Find critical evidence
    const criticalEvidence = window.gameConfig.evidence.filter(e => e.significance === 'critical');
    criticalEvidence.slice(0, 5).forEach(evidence => {
        const li = document.createElement('li');
        li.textContent = evidence.title;
        trailList.appendChild(li);
    });
    
    trail.appendChild(trailList);
    explanationSection.appendChild(trail);
    
    explanationDiv.appendChild(explanationSection);
    
    showScreen('resolution-screen');
}

// ===== TUTORIAL =====
function showTutorial() {
    if (window.gameConfig.settings.hintsEnabled) {
        const tutorial = document.getElementById('tutorial-overlay');
        tutorial.classList.add('active');
    }
}

function closeTutorial() {
    const tutorial = document.getElementById('tutorial-overlay');
    tutorial.classList.remove('active');
}

// ===== GAME INITIALIZATION =====
function initializeGame() {
    // Update briefing with game config
    document.getElementById('briefing-company').textContent = window.gameConfig.companyName;
    document.getElementById('briefing-breach-type').textContent = window.gameConfig.breachType;
    
    // Setup event listeners
    document.getElementById('start-investigation-btn').addEventListener('click', () => {
        showScreen('investigation-screen');
        showView('case-files-view');
        playBackgroundMusic();
        
        // Show tutorial after a brief delay
        setTimeout(() => {
            showTutorial();
        }, 500);
    });
    
    document.getElementById('tab-case-files').addEventListener('click', () => {
        showView('case-files-view');
        playSound('sound_evidence_select');
    });
    
    document.getElementById('tab-detective-board').addEventListener('click', () => {
        showView('detective-board-view');
        playSound('sound_evidence_select');
        
        // Reset sidebar toggle button icon on mobile
        if (window.innerWidth <= 600) {
            const sidebarToggle = document.getElementById('sidebar-toggle-btn');
            const evidenceSidebar = document.getElementById('evidence-sidebar');
            if (sidebarToggle && evidenceSidebar) {
                const isOpen = evidenceSidebar.classList.contains('open');
                sidebarToggle.textContent = isOpen ? '📋' : '📁';
            }
        }
    });
    
    document.getElementById('submit-accusation-btn').addEventListener('click', () => {
        openAccusationModal();
        playSound('sound_evidence_select');
    });
    
    document.getElementById('close-evidence-viewer').addEventListener('click', closeEvidenceViewer);
    
    document.getElementById('close-accusation-modal').addEventListener('click', closeAccusationModal);
    
    document.getElementById('accusation-reasoning').addEventListener('input', updateSubmitButton);
    
    document.getElementById('submit-final-accusation').addEventListener('click', submitAccusation);
    
    document.getElementById('restart-game-btn').addEventListener('click', () => {
        // Reset game state
        gameState = {
            currentView: 'briefing',
            viewedEvidence: new Set(),
            boardEvidence: [],
            connections: [],
            selectedSuspect: null,
            accusationReasoning: '',
            gameMode: gameState.gameMode
        };
        
        // Clear board
        clearBoard();
        
        // Reset accusation form
        document.getElementById('accusation-reasoning').value = '';
        
        // Show briefing
        showScreen('briefing-screen');
        playBackgroundMusic();
    });
    
    document.getElementById('close-tutorial').addEventListener('click', closeTutorial);
    
    // Sidebar toggle for mobile
    const sidebarToggle = document.getElementById('sidebar-toggle-btn');
    const evidenceSidebar = document.getElementById('evidence-sidebar');
    if (sidebarToggle && evidenceSidebar) {
        sidebarToggle.addEventListener('click', () => {
            const isOpen = evidenceSidebar.classList.toggle('open');
            sidebarToggle.textContent = isOpen ? '📋' : '📁';
            playSound('sound_evidence_select');
        });
    }
    
    // Board help button
    const boardHelpBtn = document.getElementById('board-help-btn');
    if (boardHelpBtn) {
        boardHelpBtn.addEventListener('click', () => {
            showTutorial();
            playSound('sound_evidence_select');
        });
    }
    
    // Initialize views
    initializeCaseFiles();
    initializeDetectiveBoard();
    
    // Show briefing screen
    showScreen('briefing-screen');
}

// ===== MAIN RUN FUNCTION =====
function run(mode) {
    lib.log('Cyber Sleuth: Data Breach Detective - Starting...');
    lib.log('Mode: ' + mode);
    
    gameState.gameMode = mode;
    
    // Show game parameters
    lib.showGameParameters({
        name: 'Game Settings',
        params: {
            'Hints Enabled': {
                key: 'gameConfig.settings.hintsEnabled',
                type: 'checkbox',
                onChange: (value) => {
                    window.gameConfig.settings.hintsEnabled = value;
                }
            },
            'Board Background Color': {
                key: 'gameConfig.settings.boardBackgroundColor',
                type: 'color',
                onChange: (value) => {
                    window.gameConfig.settings.boardBackgroundColor = value;
                    drawConnections();
                }
            },
            'Connection Line Color': {
                key: 'gameConfig.settings.connectionLineColor',
                type: 'color',
                onChange: (value) => {
                    window.gameConfig.settings.connectionLineColor = value;
                    drawConnections();
                }
            },
            'Difficulty Level': {
                key: 'gameConfig.settings.difficultyLevel',
                type: 'dropdown',
                options: [
                    {label: 'Easy', value: 'easy'},
                    {label: 'Medium', value: 'medium'},
                    {label: 'Hard', value: 'hard'}
                ],
                onChange: (value) => {
                    window.gameConfig.settings.difficultyLevel = value;
                }
            }
        }
    });
    
    // Preload assets then initialize
    preloadAssets().then(() => {
        lib.log('Assets loaded successfully');
        initializeGame();
        
        if (mode === 'edit') {
            lib.log('Edit mode: Game parameters available in settings panel');
        }
    }).catch(err => {
        lib.log('Error loading assets: ' + err);
    });
}

// Expose run function to window
if (typeof window !== 'undefined') {
    window.run = run;
}
