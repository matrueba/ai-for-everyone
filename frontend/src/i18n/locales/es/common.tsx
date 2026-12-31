import type { MenuLabels } from "../../content-types";

export const common = {
    appName: "AI for Everyone",

    menu: {
        home: "Inicio",
        history: "Historia de la IA",
        train: "Entrenamiento",
        "gradient-descent": "Descenso del gradiente",
        inference: "Inferencia",
        "neural-network": "Redes Neuronales",
        evaluation: "Evaluación",
        "model-training": "Entrena los modelos",
        "unsupervised-intro": "Introducción",
        clustering: "Clustering",
        "dimensionality-reduction": "Reducción dimensional",
        visualizer: "Modelos avanzados y LLM",
    } satisfies MenuLabels,

    nav: {
        label: "Navegación principal",
        groups: {
            history: "Historia de la IA",
            supervised: "Fundamentos y aprendizaje supervisado",
            unsupervised: "Aprendizaje no supervisado",
            networks: "Redes Neuronales",
            advanced: "Modelos avanzados y LLM",
        },
        openMenu: "Abrir menú",
        closeMenu: "Cerrar menú",
        closeSubmenu: "Cerrar submenú",
        next: "Siguiente paso",
        skipTo: "O salta directamente a",
        recommended: "Recomendado",
    },

    comingSoon: {
        body: "Sección en Construcción",
        chip: "Contenido por definir",
    },

    sidebar: {
        status: "Estado",
        backendOnline: "Backend conectado",
        backendOffline: "Backend no disponible",
        backendChecking: "Comprobando backend…",
    },

    chart3d: {
        resetView: "Volver a la vista inicial",
        dragHint: "Arrastra para girar · rueda para acercar",
        costLow: "coste bajo",
        costHigh: "coste alto",
        start: "Inicio",
        nextStep: "Siguiente paso (−∇)",
        residuals: "Errores (residuos)",
        boundary: "Frontera p = 0,5",
    },

    theme: {
        label: "Tema",
        light: "Claro",
        dark: "Oscuro",
    },

    language: {
        label: "Idioma",
        es: "Español",
        en: "English",
        switchTo: "Cambiar a español",
    },

    footer: {
        copyright: "© 2026 AI for Everyone",
        github: "Código en GitHub",
    },

    actions: {
        retry: "Reintentar",
        reset: "Reiniciar",
        play: "Iniciar entrenamiento",
        pause: "Pausar",
    },

    labels: {
        iteration: "Iteración",
        cost: "Coste",
        logLoss: "Log Loss",
        learningRate: "LR",
    },

    states: {
        loading: "Cargando…",
        noData: "No hay datos disponibles",
        noData3d: "No hay datos disponibles para la visualización 3D",
    },
};
