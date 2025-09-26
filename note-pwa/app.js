document.addEventListener('DOMContentLoaded', async () => {
    // Service Worker Registration
    if ('serviceWorker' in navigator) {
        try {
            const registration = await navigator.serviceWorker.register('service-worker.js');
            console.log('Service Worker registered with scope:', registration.scope);
        } catch (error) {
            console.error('Service Worker registration failed:', error);
        }
    }
    
    // Element Selectors
    const notesListView = document.getElementById('notes-list-view');
    const noteEditorView = document.getElementById('note-editor-view');
    const notesContainer = document.getElementById('notes-container');
    const addNoteBtn = document.getElementById('add-note-btn');
    const backBtn = document.getElementById('back-btn');
    const saveNoteBtn = document.getElementById('save-note-btn');
    const deleteNoteBtn = document.getElementById('delete-note-btn');
    const noteTitleInput = document.getElementById('note-title');
    const noteContentInput = document.getElementById('note-content');

    let currentNoteId = null;

    // --- View Switching ---
    function showEditorView(note = null) {
        if (note) {
            currentNoteId = note.id;
            noteTitleInput.value = note.title;
            noteContentInput.value = note.content;
            deleteNoteBtn.style.display = 'block';
        } else {
            currentNoteId = null;
            noteTitleInput.value = '';
            noteContentInput.value = '';
            deleteNoteBtn.style.display = 'none';
        }
        notesListView.classList.remove('active');
        noteEditorView.classList.add('active');
    }

    function showListView() {
        currentNoteId = null;
        noteEditorView.classList.remove('active');
        notesListView.classList.add('active');
        renderNotes();
    }

    // --- Data Rendering ---
    async function renderNotes() {
        const notes = await getAllNotes();
        notesContainer.innerHTML = ''; // Clear existing notes
        if (notes.length === 0) {
            notesContainer.innerHTML = '<p class="empty-state">还没有笔记，点击右下角按钮添加一个吧！</p>';
            return;
        }

        notes.forEach(note => {
            const noteCard = document.createElement('div');
            noteCard.className = 'note-card';
            noteCard.dataset.id = note.id;
            
            const title = document.createElement('h2');
            title.className = 'note-card-title';
            title.textContent = note.title || '无标题笔记';
            
            const date = document.createElement('p');
            date.className = 'note-card-date';
            date.textContent = new Date(note.updatedAt).toLocaleString();

            noteCard.appendChild(title);
            noteCard.appendChild(date);
            
            noteCard.addEventListener('click', () => showEditorView(note));
            notesContainer.appendChild(noteCard);
        });
    }

    // --- Event Listeners ---
    addNoteBtn.addEventListener('click', () => showEditorView());
    backBtn.addEventListener('click', showListView);

    saveNoteBtn.addEventListener('click', async () => {
        const title = noteTitleInput.value.trim();
        const content = noteContentInput.value.trim();
        
        if (!title && !content) {
            // If both are empty, treat it as a cancellation or do nothing.
            showListView();
            return;
        }

        const note = {
            title: title,
            content: content,
        };
        
        if (currentNoteId) {
            note.id = currentNoteId;
        }

        await saveNote(note);
        showListView();
    });

    deleteNoteBtn.addEventListener('click', async () => {
        if (currentNoteId && confirm('确定要删除这篇笔记吗？')) {
            await deleteNoteById(currentNoteId);
            showListView();
        }
    });

    // --- Initial Load ---
    try {
        await initDB();
        showListView(); // Initially render notes on the list view
    } catch (error) {
        console.error("Failed to initialize the app:", error);
        alert("应用加载失败，请刷新重试。");
    }
});