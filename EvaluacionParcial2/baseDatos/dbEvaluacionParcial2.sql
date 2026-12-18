IF DB_ID(N'RecetasDb') IS NULL
BEGIN
    CREATE DATABASE RecetasDb;
END
GO

USE RecetasDb;
GO

IF OBJECT_ID(N'dbo.RecetaIngredientes', N'U') IS NOT NULL DROP TABLE dbo.RecetaIngredientes;
IF OBJECT_ID(N'dbo.Recetas', N'U') IS NOT NULL DROP TABLE dbo.Recetas;
IF OBJECT_ID(N'dbo.Ingredientes', N'U') IS NOT NULL DROP TABLE dbo.Ingredientes;
GO

CREATE TABLE dbo.Recetas (
    receta_id           INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Recetas PRIMARY KEY,
    nombre              NVARCHAR(150) NOT NULL,
    descripcion         NVARCHAR(MAX) NULL,
    tiempo_preparacion  INT NOT NULL CONSTRAINT CK_Recetas_Tiempo CHECK (tiempo_preparacion > 0), -- minutos
    dificultad          NVARCHAR(30) NOT NULL CONSTRAINT CK_Recetas_Dificultad CHECK (dificultad IN (N'Baja', N'Media', N'Alta'))
);
GO

CREATE TABLE dbo.Ingredientes (
    ingrediente_id  INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Ingredientes PRIMARY KEY,
    nombre          NVARCHAR(120) NOT NULL CONSTRAINT UQ_Ingredientes_Nombre UNIQUE,
    cantidad        DECIMAL(10,2) NOT NULL CONSTRAINT CK_Ingredientes_Cantidad CHECK (cantidad >= 0),
    unidad          NVARCHAR(30) NOT NULL,
    calorias        DECIMAL(10,2) NOT NULL CONSTRAINT CK_Ingredientes_Calorias CHECK (calorias >= 0)
);
GO

CREATE TABLE dbo.RecetaIngredientes (
    receta_id       INT NOT NULL,
    ingrediente_id  INT NOT NULL,
    cantidad_usada  DECIMAL(10,2) NOT NULL CONSTRAINT CK_RecetaIngredientes_Cantidad CHECK (cantidad_usada > 0),
    unidad_usada    NVARCHAR(30) NOT NULL,
    CONSTRAINT PK_RecetaIngredientes PRIMARY KEY (receta_id, ingrediente_id),
    CONSTRAINT FK_RecetaIngredientes_Recetas FOREIGN KEY (receta_id)
        REFERENCES dbo.Recetas (receta_id) ON DELETE CASCADE,
    CONSTRAINT FK_RecetaIngredientes_Ingredientes FOREIGN KEY (ingrediente_id)
        REFERENCES dbo.Ingredientes (ingrediente_id) ON DELETE NO ACTION
);
GO

-- Datos iniciales de prueba
INSERT INTO dbo.Ingredientes (nombre, cantidad, unidad, calorias) VALUES
    (N'Arroz', 5000, N'g', 130),
    (N'Pollo', 3000, N'g', 165),
    (N'Aceite de oliva', 1000, N'ml', 884);

INSERT INTO dbo.Recetas (nombre, descripcion, tiempo_preparacion, dificultad) VALUES
    (N'Arroz con pollo', N'Preparación clásica en olla con sofrito base.', 45, N'Media');

INSERT INTO dbo.RecetaIngredientes (receta_id, ingrediente_id, cantidad_usada, unidad_usada) VALUES
    (1, 1, 400, N'g'),
    (1, 2, 500, N'g'),
    (1, 3, 30,  N'ml');
GO