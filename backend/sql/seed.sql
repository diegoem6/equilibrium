-- Datos iniciales de ejemplo (opcional, se puede editar o borrar)

INSERT INTO tratamientos (nombre, descripcion, precio, duracion_minutos) VALUES
('Masaje descontracturante', 'Masaje profundo para aliviar tensión muscular', 1800, 60),
('Masaje relajante', 'Masaje suave orientado a la relajación general', 1600, 60),
('Drenaje linfático', 'Técnica manual para estimular el sistema linfático', 2000, 50),
('Masaje deportivo', 'Enfocado en recuperación muscular post actividad física', 2000, 60),
('Piedras calientes', 'Masaje con piedras volcánicas', 2200, 75)
ON CONFLICT DO NOTHING;
