const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Content = sequelize.define('Content', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  topic: {
    type: DataTypes.STRING,
    allowNull: false
  },
  keywords: {
    type: DataTypes.JSONB,
    allowNull: true
  },
  outline: {
    type: DataTypes.JSONB,
    allowNull: true
  },
  draft: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  seoMetadata: {
    type: DataTypes.JSONB,
    allowNull: true
  },
  tone: {
    type: DataTypes.STRING,
    allowNull: true
  },
  wordCount: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  version: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  projectId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'Projects',
      key: 'id'
    }
  },
  metaTitle: {
    type: DataTypes.STRING,
    allowNull: true
  },
  metaDescription: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  seoScore: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 0
  },
  keywordDensity: {
    type: DataTypes.JSON,
    allowNull: true
  }
});

  return Content;
};