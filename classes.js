/**
 * CLASS: Item
 * Representa un producto en la lista de compra
 */
class Item {
    constructor(id, name, category, defaultUnit) {
        this.id = id;
        this.name = name;
        this.category = category;
        this.unit = defaultUnit;
        this.quantity = 0;
    }

    /**
     * Incrementa la cantidad en 1
     */
    increment() {
        this.quantity += 1;
    }

    /**
     * Decrementa la cantidad en 1 (no puede ser menor a 0)
     */
    decrement() {
        if (this.quantity > 0) {
            this.quantity -= 1;
        }
    }

    /**
     * Establece la unidad
     */
    setUnit(unit) {
        this.unit = unit;
    }

    /**
     * Resetea el item a cantidad 0
     */
    reset() {
        this.quantity = 0;
    }

    /**
     * Retorna representación en string para lista generada
     */
    toString() {
        return `${this.name} x${this.quantity} ${this.unit}`;
    }
}

/**
 * CLASS: Preset
 * Representa un catálogo de productos
 */
class Preset {
    constructor(id, name) {
        this.id = id;
        this.name = name;
        this.items = [];
    }

    /**
     * Agrega un nuevo item al preset
     */
    addItem(item) {
        this.items.push(item);
    }

    /**
     * Obtiene un item por ID
     */
    getItemById(id) {
        return this.items.find(item => item.id === id);
    }

    /**
     * Obtiene todos los items agrupados por categoría y ordenados alfabéticamente
     */
    getItemsByCategory() {
        const grouped = {};
        this.items.forEach(item => {
            if (!grouped[item.category]) {
                grouped[item.category] = [];
            }
            grouped[item.category].push(item);
        });
        
        // Ordenar items dentro de cada categoría alfabéticamente por nombre
        Object.keys(grouped).forEach(category => {
            grouped[category].sort((a, b) => a.name.localeCompare(b.name));
        });
        
        return grouped;
    }

    /**
     * Obtiene items con cantidad > 0
     */
    getActiveItems() {
        return this.items.filter(item => item.quantity > 0);
    }

    /**
     * Resetea todos los items
     */
    reset() {
        this.items.forEach(item => item.reset());
    }

    /**
     * Elimina un item por ID
     */
    removeItem(id) {
        this.items = this.items.filter(item => item.id !== id);
    }
}

/**
 * CLASS: AppState
 * Maneja el estado global de la aplicación
 */
class AppState {
    constructor() {
        this.presets = [];
        this.currentPresetId = null;
        this.nextItemId = 1;
        this.nextPresetId = 1;
    }

    /**
     * Crea un nuevo preset
     */
    createPreset(name) {
        const preset = new Preset(this.nextPresetId++, name);
        this.presets.push(preset);
        return preset;
    }

    /**
     * Obtiene el preset actual
     */
    getCurrentPreset() {
        if (!this.currentPresetId) return null;
        return this.presets.find(p => p.id === this.currentPresetId);
    }

    /**
     * Establece el preset actual
     */
    setCurrentPreset(presetId) {
        this.currentPresetId = presetId;
    }

    /**
     * Agrega un item al preset actual
     */
    addItemToCurrentPreset(name, category, unit) {
        const preset = this.getCurrentPreset();
        if (!preset) return null;

        const item = new Item(this.nextItemId++, name, category, unit);
        preset.addItem(item);
        return item;
    }

    /**
     * Obtiene un item del preset actual
     */
    getItemFromCurrentPreset(itemId) {
        const preset = this.getCurrentPreset();
        if (!preset) return null;
        return preset.getItemById(itemId);
    }

    /**
     * Incrementa cantidad de un item
     */
    incrementItem(itemId) {
        const item = this.getItemFromCurrentPreset(itemId);
        if (item) item.increment();
    }

    /**
     * Decrementa cantidad de un item
     */
    decrementItem(itemId) {
        const item = this.getItemFromCurrentPreset(itemId);
        if (item) item.decrement();
    }

    /**
     * Cambia la unidad de un item
     */
    setItemUnit(itemId, unit) {
        const item = this.getItemFromCurrentPreset(itemId);
        if (item) item.setUnit(unit);
    }

    /**
     * Genera lista de compra formateada
     */
    generateListText() {
        const preset = this.getCurrentPreset();
        if (!preset) return '';

        const itemsByCategory = preset.getItemsByCategory();
        const activeItems = preset.getActiveItems();

        if (activeItems.length === 0) {
            return 'Sin items en la lista';
        }

        let text = '';
        const categories = Object.keys(itemsByCategory).sort();

        categories.forEach(category => {
            const categoryItems = itemsByCategory[category].filter(item => item.quantity > 0);
            if (categoryItems.length > 0) {
                text += `${category}\n`;
                categoryItems.forEach(item => {
                    text += `${item.toString()}\n`;
                });
                text += '\n';
            }
        });

        return text.trim();
    }

    /**
     * Resetea el preset actual
     */
    resetCurrentPreset() {
        const preset = this.getCurrentPreset();
        if (preset) preset.reset();
    }

    /**
     * Guarda el estado en localStorage
     */
    save() {
        const data = {
            presets: this.presets.map(preset => ({
                id: preset.id,
                name: preset.name,
                items: preset.items.map(item => ({
                    id: item.id,
                    name: item.name,
                    category: item.category,
                    unit: item.unit,
                    quantity: item.quantity
                }))
            })),
            currentPresetId: this.currentPresetId,
            nextItemId: this.nextItemId,
            nextPresetId: this.nextPresetId
        };
        localStorage.setItem('verduleria_state', JSON.stringify(data));
    }

    /**
     * Carga el estado desde localStorage
     */
    load() {
        const data = localStorage.getItem('verduleria_state');
        if (!data) return false;

        try {
            const parsed = JSON.parse(data);
            this.nextItemId = parsed.nextItemId || 1;
            this.nextPresetId = parsed.nextPresetId || 1;
            this.currentPresetId = parsed.currentPresetId;

            this.presets = parsed.presets.map(presetData => {
                const preset = new Preset(presetData.id, presetData.name);
                preset.items = presetData.items.map(itemData => {
                    const item = new Item(
                        itemData.id,
                        itemData.name,
                        itemData.category,
                        itemData.unit
                    );
                    item.quantity = itemData.quantity;
                    return item;
                });
                return preset;
            });

            return true;
        } catch (error) {
            console.error('Error loading state:', error);
            return false;
        }
    }
}
