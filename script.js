document.addEventListener('DOMContentLoaded', () => {
    let memories = [
        {
            id: '1',
            date: '2026-03-01',
            location: 'Library Café',
            title: 'Solved my Java bug here',
            description: 'Quiet corner near the window. Finally understood recursion after 3 hours of staring at the screen. The caramel macchiato helped!',
            tags: ['coding', 'coffee', 'focus'],
            mapPos: { x: 30, y: 40 } 
        },
        {
            id: '2',
            date: '2026-03-05',
            location: 'Main Campus Quad',
            title: 'Found a great study spot under the oak tree',
            description: 'Perfect weather today. Read through two chapters of OS before my battery died. A squirrel tried to steal my chips.',
            tags: ['study', 'ideas'],
            mapPos: { x: 70, y: 60 }
        }
    ];
    let currentFilter = 'all';
    const navLinks = document.querySelectorAll('.nav-links a[data-target]');
    const navTriggers = document.querySelectorAll('.nav-trigger');
    const viewSections = document.querySelectorAll('.view-section');
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinksContainer = document.querySelector('.nav-links');
    const addMemoryForm = document.getElementById('addMemoryForm');
    const memoryDateInput = document.getElementById('memoryDate');
    const tagOptions = document.querySelectorAll('.tag-option');
    let selectedTags = [];
    const memoriesContainer = document.getElementById('memoriesContainer');
    const memoriesEmptyState = document.getElementById('memoriesEmptyState');
    const tagFilters = document.querySelectorAll('.tag-filter');
    const timelineContainer = document.getElementById('timelineContainer');
    const timelineEmptyState = document.getElementById('timelineEmptyState');
    const mapMarkersArea = document.getElementById('mapMarkersArea');
    const mapEmptyState = document.getElementById('mapEmptyState');
    const mapTooltip = document.getElementById('mapTooltip');
    const tooltipContent = document.getElementById('tooltipContent');
    const closeTooltipBtn = document.getElementById('closeTooltip');
    const memoryCardTemplate = document.getElementById('memoryCardTemplate');
    const timelineItemTemplate = document.getElementById('timelineItemTemplate');
    const toastContainer = document.getElementById('toastContainer');
    init();
    function init() {
        setupNavigation();
        setupForm();
        setupFilters();
        updateAllViews();
        memoryDateInput.valueAsDate = new Date();
    }
    function setupNavigation() {
        const handleNav = (targetId) => {
            viewSections.forEach(sec => sec.classList.remove('active'));
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                targetSection.classList.add('active');
            }
            navLinks.forEach(link => {
                if(link.getAttribute('data-target') === targetId) {
                    link.classList.add('active');
                } else {
                    link.classList.remove('active');
                }
            });
            if(window.innerWidth <= 768) {
                navLinksContainer.classList.remove('show');
            }
            closeTooltip();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        };
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                handleNav(link.getAttribute('data-target'));
            });
        });
        navTriggers.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                handleNav(btn.getAttribute('data-target'));
            });
        });
        mobileMenuBtn.addEventListener('click', () => {
            navLinksContainer.classList.toggle('show');
        });
    }
    function setupForm() {
        tagOptions.forEach(tag => {
            tag.addEventListener('click', () => {
                const tagValue = tag.getAttribute('data-value');
                if (selectedTags.includes(tagValue)) {
                    selectedTags = selectedTags.filter(t => t !== tagValue);
                    tag.classList.remove('selected');
                } else {
                    if (selectedTags.length < 3) {
                        selectedTags.push(tagValue);
                        tag.classList.add('selected');
                    } else {
                        showToast('Maximum 3 tags allowed', 'info');
                    }
                }
            });
        });
        addMemoryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const location = document.getElementById('locationName').value.trim();
            const date = document.getElementById('memoryDate').value;
            const title = document.getElementById('momentTitle').value.trim();
            const description = document.getElementById('momentDescription').value.trim();
            if (!location || !date || !title || !description) {
                showToast('Please fill all required fields.', 'error');
                return;
            }
            const randomX = Math.floor(Math.random() * 80) + 10; 
            const randomY = Math.floor(Math.random() * 80) + 10;
            const newMemory = {
                id: Date.now().toString(),
                location,
                date,
                title,
                description,
                tags: [...selectedTags],
                mapPos: { x: randomX, y: randomY }
            };
            memories.push(newMemory);
            sortMemoriesByDate();
            updateAllViews();
            addMemoryForm.reset();
            memoryDateInput.valueAsDate = new Date();
            selectedTags = [];
            tagOptions.forEach(t => t.classList.remove('selected'));
            showToast('Moment saved successfully!', 'success');
            setTimeout(() => {
                document.querySelector('.nav-links a[data-target="memories"]').click();
            }, 800);
        });
    }
    function setupFilters() {
        tagFilters.forEach(filter => {
            filter.addEventListener('click', () => {
                tagFilters.forEach(f => f.classList.remove('active'));
                filter.classList.add('active');
                currentFilter = filter.getAttribute('data-filter');
                renderMemoriesGrid();
            });
        });
    }
    function updateAllViews() {
        sortMemoriesByDate();
        renderMemoriesGrid();
        renderTimeline();
        renderMapMarkers();
    }
    function sortMemoriesByDate() {
        memories.sort((a, b) => new Date(b.date) - new Date(a.date));
    }
    function formatDate(dateString) {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('en-US', options);
    }
    function renderMemoriesGrid() {
        const existingCards = memoriesContainer.querySelectorAll('.memory-card');
        existingCards.forEach(card => card.remove());
        const filtered = currentFilter === 'all' 
            ? memories 
            : memories.filter(m => m.tags.includes(currentFilter));
        if (filtered.length === 0) {
            memoriesEmptyState.style.display = 'block';
        } else {
            memoriesEmptyState.style.display = 'none';
            filtered.forEach(memory => {
                const clone = memoryCardTemplate.content.cloneNode(true);
                const card = clone.querySelector('.memory-card');
                card.querySelector('.card-date').textContent = formatDate(memory.date);
                card.querySelector('.card-location span').textContent = memory.location;
                card.querySelector('.card-title').textContent = memory.title;
                card.querySelector('.card-desc').textContent = memory.description;
                const tagsContainer = card.querySelector('.card-tags');
                memory.tags.forEach(tag => {
                    const tagEl = document.createElement('span');
                    tagEl.classList.add('tag');
                    tagEl.textContent = tag;
                    tagsContainer.appendChild(tagEl);
                });
                memoriesContainer.appendChild(clone);
            });
        }
    }
    function renderTimeline() {
        const existingItems = timelineContainer.querySelectorAll('.timeline-item');
        existingItems.forEach(item => item.remove());
        if (memories.length === 0) {
            timelineEmptyState.style.display = 'block';
            document.querySelector('.timeline-line').style.display = 'none';
        } else {
            timelineEmptyState.style.display = 'none';
            document.querySelector('.timeline-line').style.display = 'block';
            memories.forEach(memory => {
                const clone = timelineItemTemplate.content.cloneNode(true);
                clone.querySelector('.timeline-date').textContent = formatDate(memory.date);
                clone.querySelector('.time-title').textContent = memory.title;
                clone.querySelector('.time-location span').textContent = memory.location;
                clone.querySelector('.time-desc').textContent = memory.description;
                const tagsContainer = clone.querySelector('.time-tags');
                tagsContainer.className = 'card-tags'; 
                memory.tags.forEach(tag => {
                    const tagEl = document.createElement('span');
                    tagEl.classList.add('tag');
                    tagEl.textContent = tag;
                    tagsContainer.appendChild(tagEl);
                });
                timelineContainer.appendChild(clone);
            });
        }
    }
    function renderMapMarkers() {
        mapMarkersArea.innerHTML = ''; 
        if (memories.length === 0) {
            mapEmptyState.style.display = 'flex';
        } else {
            mapEmptyState.style.display = 'none';
            memories.forEach(memory => {
                const marker = document.createElement('div');
                marker.classList.add('map-marker');
                marker.style.left = `${memory.mapPos.x}%`;
                marker.style.top = `${memory.mapPos.y}%`;
                marker.innerHTML = `
                    <div class="marker-pin"><div class="marker-inner"></div></div>
                `;
                marker.addEventListener('click', (e) => {
                    e.stopPropagation();
                    document.querySelectorAll('.map-marker').forEach(m => m.classList.remove('active'));
                    marker.classList.add('active');
                    tooltipContent.innerHTML = `
                        <h4 style="margin-bottom:0.3rem">${memory.title}</h4>
                        <div style="font-size:0.85rem; color:var(--primary); margin-bottom:0.5rem">
                            <i class="ph-fill ph-map-pin"></i> ${memory.location}
                        </div>
                        <p style="font-size:0.9rem; color:var(--text-muted); display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">
                            ${memory.description}
                        </p>
                    `;
                    mapTooltip.classList.add('show');
                });
                mapMarkersArea.appendChild(marker);
            });
        }
    }
    closeTooltipBtn.addEventListener('click', closeTooltip);
    document.getElementById('map').addEventListener('click', closeTooltip);
    function closeTooltip() {
        mapTooltip.classList.remove('show');
        document.querySelectorAll('.map-marker').forEach(m => m.classList.remove('active'));
    }
    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.classList.add('toast');
        let icon = 'ph-check-circle';
        let color = 'var(--accent-sage)';
        if (type === 'error') {
            icon = 'ph-warning-circle';
            color = '#FF6B6B';
        } else if (type === 'info') {
            icon = 'ph-info';
            color = 'var(--primary)';
        }
        toast.style.borderLeftColor = color;
        toast.innerHTML = `
            <i class="ph-fill ${icon}" style="color: ${color}"></i>
            <div class="toast-content">
                <span class="toast-title">${type === 'success' ? 'Success' : (type === 'error' ? 'Error' : 'Notification')}</span>
                <span class="toast-msg">${message}</span>
            </div>
        `;
        toastContainer.appendChild(toast);
        setTimeout(() => {
            toast.style.animation = 'fadeOut var(--transition-fast) forwards';
            setTimeout(() => {
                if (toast.parentElement) {
                    toast.remove();
                }
            }, 300);
        }, 3000);
    }
});
