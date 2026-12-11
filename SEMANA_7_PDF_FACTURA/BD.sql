IF DB_ID('FacturacionWeb') IS NULL
    CREATE DATABASE FacturacionWeb;
GO

USE FacturacionWeb;
GO

IF OBJECT_ID('dbo.FacturaDetalles', 'U') IS NOT NULL
    DROP TABLE dbo.FacturaDetalles;
GO

IF OBJECT_ID('dbo.Facturas', 'U') IS NOT NULL
    DROP TABLE dbo.Facturas;
GO

CREATE TABLE dbo.Facturas (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    NumeroComprobante VARCHAR(20) NOT NULL,
    ClaveAcceso VARCHAR(49) NOT NULL,
    FechaEmision DATETIME NOT NULL DEFAULT GETDATE(),
    EstadoAutorizacion VARCHAR(25) NOT NULL DEFAULT 'AUTORIZADO',
    NumeroAutorizacion VARCHAR(49) NOT NULL,
    FechaAutorizacion DATETIME NOT NULL DEFAULT GETDATE(),
    RucEmisor VARCHAR(13) NOT NULL,
    RazonSocialEmisor VARCHAR(150) NOT NULL,
    DireccionEmisor VARCHAR(200) NOT NULL,
    IdentificacionCliente VARCHAR(20) NOT NULL,
    NombreCliente VARCHAR(150) NOT NULL,
    CorreoCliente VARCHAR(120) NULL,
    DireccionCliente VARCHAR(200) NULL,
    FormaPago VARCHAR(60) NOT NULL,
    Subtotal DECIMAL(12,2) NOT NULL DEFAULT 0,
    Descuento DECIMAL(12,2) NOT NULL DEFAULT 0,
    Iva DECIMAL(12,2) NOT NULL DEFAULT 0,
    Total DECIMAL(12,2) NOT NULL DEFAULT 0
);
GO

CREATE TABLE dbo.FacturaDetalles (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    FacturaId INT NOT NULL,
    CodigoProducto VARCHAR(30) NOT NULL,
    Descripcion VARCHAR(200) NOT NULL,
    Cantidad DECIMAL(12,2) NOT NULL,
    PrecioUnitario DECIMAL(12,2) NOT NULL,
    SubtotalItem DECIMAL(12,2) NOT NULL,
    CONSTRAINT FK_FacturaDetalles_Facturas
        FOREIGN KEY (FacturaId) REFERENCES dbo.Facturas(Id) ON DELETE CASCADE
);
GO

INSERT INTO dbo.Facturas (
    NumeroComprobante, ClaveAcceso, FechaEmision, EstadoAutorizacion,
    NumeroAutorizacion, FechaAutorizacion,
    RucEmisor, RazonSocialEmisor, DireccionEmisor,
    IdentificacionCliente, NombreCliente, CorreoCliente, DireccionCliente,
    FormaPago, Subtotal, Descuento, Iva, Total
)
VALUES
(
    '001-001-000000101',
    '1112202601099234567800120010010000001011234567815',
    '2026-12-11 09:30:00',
    'AUTORIZADO',
    '1112202601099234567800120010010000001011234567815',
    '2026-12-11 09:31:00',
    '0992345678001',
    'Soluciones Web del Pacífico S.A.',
    'Av. Francisco de Orellana, Guayaquil',
    '0933221123',
    'Andy Riofrío Arellano',
    'andy.riofrio@correo.ec',
    'Guayaquil, Ecuador',
    'Transferencia bancaria',
    200.00,
    0.00,
    30.00,
    230.00
),
(
    '001-001-000000102',
    '1112202601099234567800120010010000001028765432119',
    '2026-12-11 11:15:00',
    'AUTORIZADO',
    '1112202601099234567800120010010000001028765432119',
    '2026-12-11 11:15:40',
    '0992345678001',
    'Soluciones Web del Pacífico S.A.',
    'Av. Francisco de Orellana, Guayaquil',
    '0918273645',
    'Comercial Andina Cía. Ltda.',
    'facturacion@comercialandina.ec',
    'Av. 9 de Octubre 1200, Guayaquil',
    'Tarjeta de crédito',
    100.00,
    10.00,
    13.50,
    103.50
),
(
    '001-001-000000103',
    '1112202601099234567800120010010000001035647382914',
    '2026-12-11 13:00:00',
    'AUTORIZADO',
    '1112202601099234567800120010010000001035647382914',
    '2026-12-11 13:00:25',
    '0992345678001',
    'Soluciones Web del Pacífico S.A.',
    'Av. Francisco de Orellana, Guayaquil',
    '0999999999001',
    'Consumidor Final',
    NULL,
    'Guayaquil',
    'Efectivo',
    40.00,
    0.00,
    6.00,
    46.00
);
GO

INSERT INTO dbo.FacturaDetalles (FacturaId, CodigoProducto, Descripcion, Cantidad, PrecioUnitario, SubtotalItem)
VALUES
    (1, 'SRV-001', 'Soporte y mantenimiento de aplicación web', 2.00, 75.00, 150.00),
    (1, 'LIC-002', 'Renovación de hosting mensual', 1.00, 50.00, 50.00),
    (2, 'PRD-010', 'Teclado mecánico inalámbrico', 1.00, 65.00, 65.00),
    (2, 'PRD-014', 'Mouse ergonómico óptico', 1.00, 35.00, 35.00),
    (3, 'SRV-008', 'Configuración de correo corporativo', 2.00, 20.00, 40.00);
GO