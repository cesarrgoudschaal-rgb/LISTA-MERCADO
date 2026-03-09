/**
 * APP.JS
 * Controlador principal y manejo de eventos UI
 */

// Instancia global del estado
const appState = new AppState();

// DOM Elements
const btnAddItem = document.getElementById('btnAddItem');
const btnGenerateList = document.getElementById('btnGenerateList');
const btnReset = document.getElementById('btnReset');
const selectPreset = document.getElementById('selectPreset');
const btnNewPreset = document.getElementById('btnNewPreset');
const categoriesContainer = document.getElementById('categoriesContainer');

// Modal New Preset
const modalNewPreset = document.getElementById('modalNewPreset');
const formNewPreset = document.getElementById('formNewPreset');
const btnClosePresetModal = document.getElementById('btnClosePresetModal');
const btnCancelPresetForm = document.getElementById('btnCancelPresetForm');
const inputPresetName = document.getElementById('presetName');

// Modal Add Item
const modalAddItem = document.getElementById('modalAddItem');
const formAddItem = document.getElementById('formAddItem');
const btnCloseModal = document.getElementById('btnCloseModal');
const btnCancelForm = document.getElementById('btnCancelForm');
const inputItemName = document.getElementById('itemName');
const selectItemCategory = document.getElementById('itemCategory');
const selectItemUnit = document.getElementById('itemUnit');

// Modal Generated List
const modalGeneratedList = document.getElementById('modalGeneratedList');
const generatedListText = document.getElementById('generatedListText');
const btnCloseListModal = document.getElementById('btnCloseListModal');
const btnCopyList = document.getElementById('btnCopyList');

/**
 * Inicializa la aplicación
 */
function init() {
    // Cargar estado desde localStorage
    const loaded = appState.load();

    // Si no hay datos guardados, crear un preset por defecto
    if (!loaded || appState.presets.length === 0) {
        const defaultPreset = appState.createPreset('Mi Lista');
        appState.setCurrentPreset(defaultPreset.id);
        appState.save();
    } else if (!appState.currentPresetId && appState.presets.length > 0) {
        appState.setCurrentPreset(appState.presets[0].id);
    }

    // Event Listeners
    setupEventListeners();

    // Renderizar UI inicial
    renderPresetSelector();
    render();
}

/**
 * Configura todos los event listeners
 */
function setupEventListeners() {
    // Selector de presets
    selectPreset.addEventListener('change', handlePresetChange);
    btnNewPreset.addEventListener('click', openNewPresetModal);

    // Botones principales
    btnAddItem.addEventListener('click', openAddItemModal);
    btnGenerateList.addEventListener('click', generateAndShowList);
    btnReset.addEventListener('click', resetList);

    // Modal New Preset
    btnClosePresetModal.addEventListener('click', closeNewPresetModal);
    btnCancelPresetForm.addEventListener('click', closeNewPresetModal);
    formNewPreset.addEventListener('submit', handleNewPreset);

    // Modal Add Item
    btnCloseModal.addEventListener('click', closeAddItemModal);
    btnCancelForm.addEventListener('click', closeAddItemModal);
    formAddItem.addEventListener('submit', handleAddItem);

    // Modal List
    btnCloseListModal.addEventListener('click', closeListModal);
    btnCopyList.addEventListener('click', copyListToClipboard);

    // Cerrar modal al hacer click fuera
    modalNewPreset.addEventListener('click', (e) => {
        if (e.target === modalNewPreset) closeNewPresetModal();
    });

    modalAddItem.addEventListener('click', (e) => {
        if (e.target === modalAddItem) closeAddItemModal();
    });

    modalGeneratedList.addEventListener('click', (e) => {
        if (e.target === modalGeneratedList) closeListModal();
    });
}

/**
 * Abre el modal para crear nuevo preset
 */
function openNewPresetModal() {
    formNewPreset.reset();
    inputPresetName.focus();
    modalNewPreset.classList.remove('hidden');
}

/**
 * Cierra el modal de nuevo preset
 */
function closeNewPresetModal() {
    modalNewPreset.classList.add('hidden');
    formNewPreset.reset();
}

/**
 * Maneja la creación de nuevo preset
 */
function handleNewPreset(e) {
    e.preventDefault();

    const name = inputPresetName.value.trim();
    if (!name) {
        alert('Por favor ingresa un nombre');
        return;
    }

    // Crear preset
    const preset = appState.createPreset(name);
    appState.setCurrentPreset(preset.id);
    appState.save();

    // Cerrar modal y actualizar UI
    closeNewPresetModal();
    renderPresetSelector();
    render();
}

/**
 * Maneja el cambio de preset
 */
function handlePresetChange(e) {
    const presetId = parseInt(e.target.value);
    appState.setCurrentPreset(presetId);
    appState.save();
    render();
}

/**
 * Renderiza el selector de presets
 */
function renderPresetSelector() {
    selectPreset.innerHTML = appState.presets
        .map(preset => `
            <option value="${preset.id}" ${preset.id === appState.currentPresetId ? 'selected' : ''}>
                ${preset.name}
            </option>
        `)
        .join('');
}

/**
 * Abre el modal para agregar item
 */
function openAddItemModal() {
    const preset = appState.getCurrentPreset();
    if (!preset) {
        alert('Crea un preset primero');
        return;
    }

    formAddItem.reset();
    inputItemName.focus();
    modalAddItem.classList.remove('hidden');
}

/**
 * Cierra el modal para agregar item
 */
function closeAddItemModal() {
    modalAddItem.classList.add('hidden');
    formAddItem.reset();
}

/**
 * Maneja el envío del formulario de agregar item
 */
function handleAddItem(e) {
    e.preventDefault();

    const name = inputItemName.value.trim();
    const category = selectItemCategory.value;
    const unit = selectItemUnit.value;

    if (!name || !category || !unit) {
        alert('Por favor completa todos los campos');
        return;
    }

    // Agregar item al estado
    appState.addItemToCurrentPreset(name, category, unit);
    appState.save();

    // Cerrar modal y renderizar
    closeAddItemModal();
    render();
}

/**
 * Incrementa cantidad de un item
 */
function incrementItem(itemId) {
    appState.incrementItem(itemId);
    appState.save();
    render();
}

/**
 * Decrementa cantidad de un item
 */
function decrementItem(itemId) {
    appState.decrementItem(itemId);
    appState.save();
    render();
}

/**
 * Genera y muestra la lista de compra
 */
function generateAndShowList() {
    const preset = appState.getCurrentPreset();
    if (!preset || preset.items.length === 0) {
        alert('Agrega items primero');
        return;
    }

    const listText = appState.generateListText();
    generatedListText.textContent = listText;
    modalGeneratedList.classList.remove('hidden');
}

/**
 * Cierra el modal de lista generada
 */
function closeListModal() {
    modalGeneratedList.classList.add('hidden');
}

/**
 * Copia la lista al portapapeles
 */
function copyListToClipboard() {
    const text = generatedListText.textContent;
    navigator.clipboard.writeText(text).then(() => {
        alert('¡Lista copiada!');
    }).catch(() => {
        alert('Error al copiar');
    });
}

/**
 * Resetea todos los items de la lista
 */
function resetList() {
    if (confirm('¿Estás seguro de que quieres resetear la lista?')) {
        appState.resetCurrentPreset();
        appState.save();
        render();
    }
}

/**
 * Elimina un item
 */
function deleteItem(itemId) {
    if (confirm('¿Eliminar este item?')) {
        const preset = appState.getCurrentPreset();
        if (preset) {
            preset.removeItem(itemId);
            appState.save();
            render();
        }
    }
}

/**
 * Renderiza la UI completa
 */
function render() {
    const preset = appState.getCurrentPreset();

    if (!preset || preset.items.length === 0) {
        categoriesContainer.innerHTML = `
            <div class="empty-state">
                <p>📭 No hay items aún</p>
                <p style="font-size: 14px;">Presiona ➕ Agregar Item para comenzar</p>
            </div>
        `;
        return;
    }

    const itemsByCategory = preset.getItemsByCategory();
    const sortedCategories = Object.keys(itemsByCategory).sort();

    categoriesContainer.innerHTML = sortedCategories
        .map(category => createCategoryHTML(category, itemsByCategory[category]))
        .join('');

    // Agregar event listeners a los botones dinámicos
    attachDynamicListeners();
}

/**
 * Crea el HTML para una categoría y sus items
 */
function createCategoryHTML(category, items) {
    const itemsHTML = items
        .map(item => createItemHTML(item))
        .join('');

    return `
        <div class="category">
            <div class="category-header">${category}</div>
            <div class="items-list">
                ${itemsHTML}
            </div>
        </div>
    `;
}

/**
 * Crea el HTML para un item individual
 */
function createItemHTML(item) {
    return `
        <div class="item" data-item-id="${item.id}">
            <div class="item-info">
                <div class="item-name">${item.name}</div>
                <div class="item-unit">${item.unit}</div>
            </div>
            <div class="item-controls">
                <button class="btn btn-secondary btn-small btn-decrement" data-item-id="${item.id}">−</button>
                <div class="quantity-display">${item.quantity}</div>
                <button class="btn btn-primary btn-small btn-increment" data-item-id="${item.id}">+</button>
                <button class="btn btn-danger btn-small btn-delete" data-item-id="${item.id}">🗑</button>
            </div>
        </div>
    `;
}

/**
 * Adjunta event listeners a elementos dinámicos
 */
function attachDynamicListeners() {
    // Botones de incremento
    document.querySelectorAll('.btn-increment').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const itemId = parseInt(e.target.dataset.itemId);
            incrementItem(itemId);
        });
    });

    // Botones de decremento
    document.querySelectorAll('.btn-decrement').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const itemId = parseInt(e.target.dataset.itemId);
            decrementItem(itemId);
        });
    });

    // Botones de eliminar
    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const itemId = parseInt(e.target.dataset.itemId);
            deleteItem(itemId);
        });
    });
}

/**
 * Inicia la aplicación cuando el DOM está listo
 */
document.addEventListener('DOMContentLoaded', init);
