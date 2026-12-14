---
title: Projeto Prisma
summary: Dashboard financiero para pequeñas empresas que cruza ingresos y gastos con indicadores del Banco Central de Brasil y genera análisis con IA. Finalista del 1.er Hackathon del IFC Concórdia.
---

## Sobre el proyecto

**Projeto Prisma** es un dashboard financiero para pequeñas empresas, hecho durante el [[hackathon-ifc-2025|1.er Hackathon del IFC Campus Concórdia]], en octubre de 2025, donde quedó entre los **finalistas**. La idea de cruzar los datos del negocio con el escenario externo venía de [[hackathon-agro-2024|AgroInsights]], que ganó el hackathon agro del campus el año anterior. La idea era ir más allá de la planilla de entradas y salidas. Además de mostrar cómo está la empresa, el panel pone esos números junto al escenario económico, para ayudar al dueño a decidir.

Después del hackathon, el equipo abrió un formulario para que gestores, empresarios y contadores contaran los problemas reales de administrar un pequeño negocio (finanzas, ventas, fijación de precios, presencia digital), para que Prisma creciera a partir de quienes viven el problema.

### Qué hace

- **Panel.** Facturación, gastos y beneficio neto en tiempo real, con gestión de productos, gastos e ingresos.
- **Inteligencia de mercado.** Busca indicadores económicos y series de estacionalidad del comercio minorista y del turismo en el SGS, el sistema de series temporales del Banco Central, y las proyecciones del Boletín Focus, ambos [[open-data|datos abiertos]].
- **Análisis con IA.** Arma un informe con los números de la empresa y el escenario económico y le pide a GPT una lectura estratégica, con una conversación para profundizar.
- **Exportación.** Ingresos y gastos de un período en CSV, listos para hoja de cálculo o contabilidad.

### Cómo se hizo

API en [[flask|Flask]] con [[sqlalchemy|SQLAlchemy]] y migraciones sobre [[postgresql|PostgreSQL]], autenticación por JWT y datos separados por cuenta. Las consultas al Banco Central se reintentan en caso de fallo y quedan en caché con tiempo de vida, para no depender de la API externa en cada carga. El front-end está en HTML, CSS y [[javascript|JavaScript]] puros, y un comando llena la base con datos de ejemplo para la demostración.
