import type { GoalMetric } from "../../content-types";

export const modelTraining = {
    title: "Entrena los modelos",
    subtitle: "¡Es tu turno! Pon en práctica lo aprendido entrenando modelos reales de IA.",

    tabs: {
        regression: "Regresión",
        classification: "Clasificación",
    },

    wizard: {
        label: "Pasos del entrenamiento",
        progress: (step: number, total: number) => `Paso ${step} de ${total}`,
        steps: {
            intro: "El problema",
            split: "División",
            training: "Entrenamiento",
            metrics: "Métricas",
            validation: "Validación",
            test: "Test",
        },
        back: "Anterior",
        next: "Siguiente",
        restart: "Empezar de nuevo",
        retrain: "Volver a entrenar",
        trainFirst: "Entrena el modelo para poder continuar.",
        diverged: "El coste se ha disparado y no hay ningún modelo que evaluar.",
        loading: "Cargando los datos…",
        loadError: "No se han podido cargar los datos",
        trainError: "No se ha podido entrenar el modelo",
        backendHint: "Comprueba que el backend está en marcha y vuelve a intentarlo.",
    },

    sets: {
        train: "Entrenamiento",
        validation: "Validación",
        test: "Test",
    },

    /** `short` heads the table columns; `unit` is empty when the value has none. */
    variables: {
        battery: { name: "Capacidad de la batería", short: "Batería", unit: "kWh" },
        weight: { name: "Peso del vehículo", short: "Peso", unit: "kg" },
        drag: { name: "Factor aerodinámico (Cx), entre 0,19 y 0,42", short: "Cx", unit: "" },
        toxicity: { name: "Toxicidad, de 1 (más baja) a 5 (más alta)", short: "Toxicidad", unit: "" },
        exposure: { name: "Tiempo de exposición", short: "Exposición", unit: "h" },
        age: { name: "Edad de la persona", short: "Edad", unit: "años" },
    },

    problems: {
        regression: {
            heading: "¿Cuántos kilómetros puede recorrer un coche eléctrico?",
            problem:
                "Un fabricante quiere estimar la autonomía de un vehículo eléctrico. Para ello dispone de las características de otros vehículos y de los kilómetros que recorre cada uno.",
            goal: "El objetivo es entrenar un modelo de regresión lineal que prediga la autonomía de un vehículo a partir de sus características.",
            /** Inputs the page does not show. */
            hidden: "Además, cada registro incluye 200 lecturas de los sensores del vehículo, como temperaturas, tensiones o presión de los neumáticos. El modelo también las usa, aunque aquí no se muestran." as string | null,
            target: { name: "Autonomía", short: "Autonomía", unit: "km" },
            goodMetrics: (goal: (metric: GoalMetric) => string) => (
                <>
                    Como predecimos un número, usaremos <strong>MAE</strong> y <strong>RMSE</strong>, que indican cuántos
                    kilómetros falla el modelo, y <strong>R²</strong>, que indica cuánto explica de la variación de la
                    autonomía. Buscamos un MAE de <strong>{goal("mae")}</strong> como máximo, un RMSE de{" "}
                    <strong>{goal("rmse")}</strong> como máximo y un R² de al menos <strong>{goal("r2")}</strong>.
                </>
            ),
        },
        classification: {
            heading: "¿Provoca enfermedad la exposición a un contaminante?",
            problem:
                "Un equipo médico estudia a un grupo de personas que han estado expuestas a distintos contaminantes. De cada una conoce las condiciones de la exposición y si ha desarrollado o no la enfermedad.",
            goal: "El objetivo es entrenar un modelo de regresión logística que prediga si una persona enfermará a partir de tres características.",
            hidden: null as string | null,
            target: { name: "Enfermedad (sí o no)", short: "Enfermedad", unit: "" },
            goodMetrics: (goal: (metric: GoalMetric) => string) => (
                <>
                    Hay más personas sanas que enfermas, así que la <strong>exactitud</strong> puede ser engañosa. Nos
                    fijaremos en la <strong>sensibilidad</strong>, porque no detectar a un enfermo es el error más grave, y
                    en el <strong>F1-Score</strong>, que la equilibra con la precisión. Buscamos un F1-Score de al menos{" "}
                    <strong>{goal("f1")}</strong>.
                </>
            ),
        },
    },

    intro: {
        variables: "Las variables",
        dataset: "El set de datos",
        datasetNote: (count: string) => `${count} registros creados de forma sintética. Estos son los primeros:`,
        metrics: "¿Qué métricas serían buenas?",
    },

    split: {
        heading: "Divide el set de datos",
        lead: "Decide qué parte de los registros usará el modelo para aprender y cuál reservas para comprobar si ha aprendido bien. El set de test es lo que queda.",
        records: (count: string) => `${count} registros`,
        resets: "Si cambias el reparto, tendrás que volver a entrenar el modelo.",
    },

    training: {
        heading: "Elige los hiperparámetros y entrena",
        lead: "Pulsa Entrenar: el modelo recorrerá el set de entrenamiento época a época y verás cómo cambia el coste.",
        normalized:
            "Antes de empezar, los datos se normalizan para que una variable con números grandes no domine a las demás.",
        learningRate: { label: "Learning rate", hint: "Tamaño de cada paso." },
        epochs: { label: "Épocas", hint: "Veces que se recorre el set completo." },
        batchSize: { label: "Tamaño del batch", hint: "Registros que se usan en cada ajuste." },
        l2: { label: "Intensidad (λ)", hint: "Fuerza de la regularización L2. Con 0 no se aplica." },
        train: "Entrenar",
        reset: "Reiniciar entrenamiento",
        chart: {
            title: { regression: "Coste (MSE) por época", classification: "Coste (Log Loss) por época" },
            epoch: "Época",
            cost: "Coste",
            empty: "Aquí verás la evolución del coste",
        },
        running: "Entrenando…",
    },

    metrics: {
        mae: "MAE",
        rmse: "RMSE",
        r2: "R²",
        accuracy: "Exactitud",
        precision: "Precisión",
        recall: "Sensibilidad",
        f1: "F1-Score",
        metric: "Métrica",
        undefined: "Sin definir",
        goal: "Objetivo",
    },

    plot: {
        title: "Autonomía real frente a predicha",
        actual: "Real (km)",
        predicted: "Predicha (km)",
        note: (count: string) =>
            `Cada punto es un vehículo de una muestra de ${count}. Cuanto más cerca de la diagonal, mejor es la predicción.`,
    },

    results: {
        heading: "¿Qué tal ha aprendido?",
        lead: "Estas son las métricas del modelo en el set de entrenamiento, es decir, con los mismos datos que ha usado para aprender.",
        note: "Unas buenas métricas aquí no bastan: el modelo podría haber memorizado los datos. Para saber si generaliza hay que probarlo con el set de validación.",
    },

    validation: {
        heading: "Evalúa el modelo con el set de validación",
        lead: "Ahora el modelo predice registros que no ha usado para aprender. Compara sus métricas con las del entrenamiento.",
        good: "¡Esto tiene buena pinta! ¿Qué tal si probamos con el set de test?",
        underfitting:
            "El modelo no alcanza el objetivo ni siquiera con los datos de entrenamiento: es un caso de subajuste. Revisa los hiperparámetros y vuelve a entrenarlo.",
        overfitting:
            "Las métricas empeoran claramente en validación: es un caso de sobreajuste. El modelo se ha ajustado demasiado a los datos de entrenamiento. Revisa los hiperparámetros y vuelve a entrenarlo.",
        short: "El modelo se queda cerca, pero no alcanza el objetivo en validación. Revisa los hiperparámetros y vuelve a entrenarlo.",
        test: "Evaluar en el set de test",
    },

    test: {
        heading: "La prueba final: el set de test",
        lead: "El modelo se enfrenta a registros que no han intervenido en ninguna decisión. Así se comportaría en el mundo real.",
        samples: "Algunas predicciones",
        actual: "Real",
        predicted: "Predicción",
        yes: "Sí",
        no: "No",
        probabilityNote:
            "El porcentaje es la probabilidad de enfermar que calcula el modelo. A partir del 50\u00a0% predice que sí.",
        tryIt: {
            heading: "Prueba el modelo con tus propios datos",
            lead: "Elige los valores y el modelo hará la predicción al momento.",
            hidden: "Las lecturas de los sensores se estiman a partir de estos tres valores.",
            result: { regression: "Autonomía estimada", classification: "Probabilidad de enfermar" },
            answer: "¿Enfermará?",
        },
        failTitle: "Todavía no",
        fail: (metrics: string) =>
            `El modelo no alcanza el objetivo en ${metrics}. Vuelve a entrenarlo con otros hiperparámetros o cambia el reparto de los datos.`,
        passTitle: "¡Enhorabuena!",
        pass: "Tu modelo ha alcanzado el objetivo en el set de test. Generaliza bien con datos que nunca había visto.",
    },
};
