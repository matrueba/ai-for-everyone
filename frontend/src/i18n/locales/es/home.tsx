import type { PageId } from "../../content-types";

export const home = {
    title: "AI for Everyone",
    subtitle:
        "Un recorrido ameno e interactivo por el funcionamiento interno de la IA moderna: Juega, experimenta, aprende y entiende la tecnología que está cambiando nuestro mundo.    ",

    actions: {
        start: "Empezar el recorrido",
    },

    /** One line per stop of the learning path, shown on the "next step" link. */
    sections: {
        history: "Ocho décadas de ideas, inviernos y avances que nos trajeron hasta los LLM.",
        train: "Qué significa que un modelo «aprenda»: datos, predicciones, error y ajuste.",
        "gradient-descent": "Mira cómo el algoritmo baja por la superficie de coste hasta el mínimo.",
        inference: "Usa modelos ya entrenados para predecir valores y clasificar en tiempo real.",
        evaluation: "Cómo medir si un modelo funciona bien con datos que nunca ha visto.",
        "model-training": "Entrena desde cero modelos de regresión y clasificación con tus propias decisiones.",
        "unsupervised-intro": "Qué puede aprender un modelo cuando los datos no traen la respuesta.",
        clustering: "Cómo agrupar datos parecidos sin decirle al modelo qué grupos existen.",
        "dimensionality-reduction": "Cómo resumir muchas características en unas pocas sin perder lo importante.",
        "neural-network": "Arrastra un punto y observa qué neuronas se encienden en una red real.",
        visualizer: "Inspecciona cómo los tokens se atienden entre sí, capa a capa y cabeza a cabeza.",
    } satisfies Record<Exclude<PageId, "home">, string>,
};
