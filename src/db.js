const { Sequelize, DataTypes } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: 'postgres',
  }
);

const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  keycloakId: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  firstName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  lastName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  username: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true,
  },

  avatarUrl: {
    type: DataTypes.STRING,
  },
}, {
  tableName: 'Users',
  freezeTableName: true
});

const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  sku: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  description: {
    type: DataTypes.TEXT,
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0,
    },
  },
  cost: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
    validate: {
      min: 0,
    },
  },
  quantity: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    validate: {
      min: 0,
    },
  },
  reorderLevel: {
    type: DataTypes.INTEGER,
    defaultValue: 10,
    validate: {
      min: 0,
    },
  },
  supplier: {
    type: DataTypes.STRING,
  },
  location: {
    type: DataTypes.STRING,
  },
  barcode: {
    type: DataTypes.STRING,
  },
  images: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: [],
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'discontinued'),
    defaultValue: 'active',
  },
  weight: {
    type: DataTypes.JSONB,
    defaultValue: { value: 0, unit: 'kg' },
  },
  dimensions: {
    type: DataTypes.JSONB,
    defaultValue: { length: 0, width: 0, height: 0, unit: 'cm' },
  },
  tags: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: [],
  },
  createdBy: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  lastModifiedBy: {
    type: DataTypes.STRING,
    allowNull: true,
  },
}, {
  tableName: 'Products',
  freezeTableName: true
});

// Virtual methods for Product
Product.prototype.getProfitMargin = function() {
  if (this.cost && this.price) {
    return ((this.price - this.cost) / this.price * 100).toFixed(2);
  }
  return 0;
};

Product.prototype.getStockStatus = function() {
  if (this.quantity === 0) {
    return 'out-of-stock';
  } else if (this.quantity <= this.reorderLevel) {
    return 'low-stock';
  } else {
    return 'in-stock';
  }
};

module.exports = { sequelize, User, Product };