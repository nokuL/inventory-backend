class Product {
  constructor(data) {
    this.id = data.id || this.generateId();
    this.name = data.name;
    this.sku = data.sku;
    this.description = data.description || '';
    this.category = data.category;
    this.price = data.price;
    this.cost = data.cost || 0;
    this.quantity = data.quantity || 0;
    this.reorderLevel = data.reorderLevel || 10;
    this.supplier = data.supplier || '';
    this.location = data.location || '';
    this.barcode = data.barcode || '';
    this.images = data.images || [];
    this.status = data.status || 'active';
    this.weight = data.weight || { value: 0, unit: 'kg' };
    this.dimensions = data.dimensions || { length: 0, width: 0, height: 0, unit: 'cm' };
    this.tags = data.tags || [];
    this.createdBy = data.createdBy || null;
    this.lastModifiedBy = data.lastModifiedBy || null;
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
  }

  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  getProfitMargin() {
    if (this.cost && this.price) {
      return ((this.price - this.cost) / this.price * 100).toFixed(2);
    }
    return 0;
  }

  getStockStatus() {
    if (this.quantity === 0) {
      return 'out-of-stock';
    } else if (this.quantity <= this.reorderLevel) {
      return 'low-stock';
    } else {
      return 'in-stock';
    }
  }

  update(data) {
    Object.keys(data).forEach(key => {
      if (key !== 'id' && key !== 'createdAt' && this.hasOwnProperty(key)) {
        this[key] = data[key];
      }
    });
    this.updatedAt = new Date().toISOString();
  }

  validate() {
    const errors = [];

    if (!this.name || this.name.trim() === '') {
      errors.push('Product name is required');
    }
    if (this.name && this.name.length > 100) {
      errors.push('Product name cannot exceed 100 characters');
    }
    if (!this.sku || this.sku.trim() === '') {
      errors.push('SKU is required');
    }
    if (!this.category || this.category.trim() === '') {
      errors.push('Category is required');
    }
    if (this.price === undefined || this.price === null) {
      errors.push('Price is required');
    }
    if (this.price < 0) {
      errors.push('Price cannot be negative');
    }
    if (this.cost < 0) {
      errors.push('Cost cannot be negative');
    }
    if (this.quantity < 0) {
      errors.push('Quantity cannot be negative');
    }
    if (!['active', 'inactive', 'discontinued'].includes(this.status)) {
      errors.push('Invalid status value');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      sku: this.sku,
      description: this.description,
      category: this.category,
      price: this.price,
      cost: this.cost,
      quantity: this.quantity,
      reorderLevel: this.reorderLevel,
      supplier: this.supplier,
      location: this.location,
      barcode: this.barcode,
      images: this.images,
      status: this.status,
      weight: this.weight,
      dimensions: this.dimensions,
      tags: this.tags,
      createdBy: this.createdBy,
      lastModifiedBy: this.lastModifiedBy,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      profitMargin: this.getProfitMargin(),
      stockStatus: this.getStockStatus()
    };
  }
}

module.exports = Product;