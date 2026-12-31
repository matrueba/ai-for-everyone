export const evaluation = {
    title: "Evaluación",
    subtitle:
        "Explora la evaluación del modelo mediante métricas interactivas y visualizaciones de pérdida en tiempo real.",

    tabs: {
        split: "División del set de datos",
        metrics: "Métricas de evaluación",
        hyperparameters: "Hiperparámetros",
        regularization: "Regularización",
    },

    intro: {
        p1: "Tras un entrenamiento completo, debemos hacernos varias preguntas fundamentales. ¿Cómo evaluamos si el entrenamiento ha sido satisfactorio? ¿Los resultados que predice el modelo son lo suficientemente buenos? ¿Funcionará correctamente con datos que no pertenecen al set de entrenamiento?",
        p2: (
            <>
                A este proceso se le denomina <strong>evaluación</strong>. En él determinaremos si el entrenamiento ha
                sido satisfactorio y si los hiperparámetros elegidos han sido adecuados.
            </>
        ),
    },

    split: {
        p1: (
            <>
                En primer lugar, vamos a formularnos la siguiente pregunta: si tengo un set completo de datos,{" "}
                <strong>¿cómo lo divido para que la evaluación del modelo sea suficientemente significativa?</strong>
            </>
        ),
        p2: "No existe una respuesta indiscutible y cada problema requiere su propio estudio en profundidad. Sin embargo, sí existe un convenio establecido: generalmente, el set de datos se divide en tres conjuntos.",
        sets: {
            train: {
                title: "Set de entrenamiento",
                body: "Los datos utilizados directamente para entrenar el modelo.",
            },
            validation: {
                title: "Set de validación",
                body: "Se utiliza tras cada entrenamiento para evaluar cómo se deben ajustar los hiperparámetros y para comparar distintas versiones del modelo.",
            },
            test: {
                title: "Set de test",
                body: "Se mantiene aislado hasta el final y se usa para evaluar qué tal generaliza el modelo con datos que nunca ha visto.",
            },
        },
        ratio: "Un reparto habitual es 70\u00a0% / 15\u00a0% / 15\u00a0%. Con millones de datos, validación y test pueden ocupar un porcentaje mucho menor.",
    },

    metrics: {
        p1: "La segunda pregunta fundamental que debemos hacernos es: ¿qué métricas son las adecuadas para evaluar el entrenamiento?",
        p2: "Existen diferentes métricas que nos permiten comprender el comportamiento de un modelo y su capacidad. Dependen del tipo de problema, ya que no se evalúa de la misma forma uno de regresión que uno de clasificación. Las más comunes por categoría son:",

        regression: {
            heading: "Regresión",
            symbols: "y: valor real · ŷ: predicción del modelo · ȳ: media de los valores reales · n: número de registros",
            mae: {
                title: "MAE (Mean Absolute Error)",
                body: "Error absoluto medio entre las predicciones y los valores reales.",
            },
            rmse: {
                title: "RMSE (Root Mean Squared Error)",
                body: "Raíz cuadrada del error cuadrático medio (MSE). Castiga especialmente los errores grandes cometidos por el modelo y se expresa en las mismas unidades que el valor que se predice.",
            },
            r2: {
                title: "R² (R cuadrado)",
                body: "Indica qué porcentaje de la varianza de los datos logra explicar el modelo. En otras palabras, cuánto mejor predice que si respondiera siempre con la media.",
            },
        },

        classification: {
            heading: "Clasificación",
            lead: (
                <>
                    Al clasificar entre dos clases, positiva y negativa, hay cuatro resultados posibles, que se recogen en
                    la <strong>matriz de confusión</strong>:
                </>
            ),
            outcomes: {
                tp: { name: "Verdadero positivo", short: "VP", body: "predice positivo y acierta." },
                tn: { name: "Verdadero negativo", short: "VN", body: "predice negativo y acierta." },
                fp: { name: "Falso positivo", short: "FP", body: "predice positivo, pero era negativo." },
                fn: { name: "Falso negativo", short: "FN", body: "predice negativo, pero era positivo." },
            },
            matrix: {
                label: "Matriz de confusión",
                predicted: "Predicción",
                actual: "Real",
                positive: "Positivo",
                negative: "Negativo",
            },
            metricsLead: "A partir de ellos se calculan las métricas:",
            accuracy: {
                title: "Exactitud (accuracy)",
                body: "Proporción total de aciertos. Es decir, del total de registros, cuántos ha acertado el modelo.",
                formula: "(VP + VN) / (VP + VN + FP + FN)",
                warning:
                    'Aunque se utiliza habitualmente como medida principal, en ocasiones puede ser engañosa. Por ejemplo, si de 1000 pacientes solo 10 están enfermos, un modelo que siempre responda "sano" tendrá un 99\u00a0% de exactitud, pero no detectará a ningún enfermo. Por ello, conviene evaluar el modelo con métricas adicionales que ofrezcan una visión más completa de su comportamiento.',
            },
            precision: {
                title: "Precisión (precision)",
                body: "De todos los que el modelo ha predicho como positivos, cuántos lo eran realmente.",
                formula: "VP / (VP + FP)",
            },
            recall: {
                title: "Sensibilidad (recall)",
                body: "De todos los positivos reales, cuántos ha detectado el modelo.",
                formula: "VP / (VP + FN)",
            },
            f1: {
                title: "F1-Score",
                body: "Media armónica de precisión y sensibilidad. Solo es alta si ambas lo son.",
                formula: "2 · (Precisión · Sensibilidad)\n/ (Precisión + Sensibilidad)",
            },
        },

        goodModel: {
            heading: "¿Cuándo es bueno un modelo?",
            body: "El nivel de exigencia para dar por bueno un modelo dependerá de las características y la naturaleza del problema. Por ejemplo, detectar enfermedades es mucho más crítico y exige mayor fiabilidad que predecir si el stock de un determinado producto se venderá esta temporada.",
        },
    },

    hyperparameters: {
        what: {
            heading: "¿Qué son los hiperparámetros y por qué son importantes?",
            p1: "Los hiperparámetros son el conjunto de configuraciones que se establecen antes del entrenamiento y que determinan cómo aprende el modelo y su rendimiento durante el proceso. Su selección y ajuste es una de las disciplinas clave en la Inteligencia Artificial.",
            distinction:
                "No deben confundirse con los parámetros (pesos y bias). Los parámetros los aprende el modelo durante el entrenamiento; los hiperparámetros los elegimos nosotros antes de empezar.",
            p2: "Una selección óptima es casi tan importante como tener un set de datos de calidad, ya que puede ser la diferencia entre un modelo con un rendimiento excelente y uno totalmente inservible.",
        },

        list: {
            lead: "Durante el recorrido por las secciones anteriores ya has tenido la oportunidad de conocer superficialmente algunos de ellos, como el learning rate (tasa de aprendizaje). Algunos de los más importantes en los algoritmos estudiados hasta el momento son:",
            learningRate: {
                title: "Learning rate (tasa de aprendizaje)",
                body: 'Controla el tamaño de los pasos con los que el modelo ajusta sus parámetros. Si es muy pequeño, el entrenamiento será excesivamente lento. Si es muy grande, el algoritmo "rebotará" de un lado a otro sin alcanzar el mínimo global.',
            },
            batchSize: {
                title: "Tamaño del batch",
                body: "Determina cuántos registros del set se le pasan al algoritmo a la vez durante el entrenamiento. Es clave a nivel computacional y está limitado por la memoria del equipo. Con un batch muy grande, cada época suele tardar menos, pero se fuerza el sistema, pudiendo llevarlo a un punto crítico. Un batch muy pequeño consume menos memoria, pero aumenta significativamente el tiempo de entrenamiento.",
            },
            epochs: {
                title: "Número de épocas (epochs)",
                body: "Número de veces que el algoritmo recorre el set de entrenamiento completo. Cuando han pasado todos los batches, decimos que se ha completado una época. Por ejemplo, con 1000 registros y batches de 100, cada época tiene 10 iteraciones. Un número pequeño reduce el tiempo de entrenamiento, pero con el riesgo de que el algoritmo no llegue al error mínimo. Un número grande le da más oportunidades de acercarse a él, aunque no lo garantiza, a cambio de un entrenamiento mucho más largo.",
            },
        },

        cost: {
            p1: "Se debe tener en cuenta que variables como el tiempo son cruciales a la hora de entrenar un sistema de IA. Podríamos pensar que lo mejor es usar siempre un learning rate y un tamaño de batch pequeños y un número de épocas grande para acercarnos al coste mínimo. Sin embargo, los sets de entrenamiento son generalmente inmensos y a menudo contienen millones de registros, por lo que el coste en tiempo y dinero puede ser significativo.",
            example:
                "Por ejemplo, una mala selección de hiperparámetros puede suponer que el entrenamiento pase de unos pocos días a meses, y de decenas de euros a miles. Por ello, su selección no es trivial.",
            outro: "Durante este viaje conoceremos muchos otros hiperparámetros; esta es solo una pequeña muestra. A continuación, tendrás la oportunidad de jugar con ellos y ver cómo afectan al rendimiento del modelo.",
        },
    },

    regularization: {
        overfitting: {
            heading: "Sobreajuste y regularización",
            p1: "Otra pregunta fundamental que puede surgir en este punto es: si las métricas en el set de entrenamiento han sido buenas, ¿por qué es importante el set de validación?",
            p2: "Para responder, imaginemos el siguiente ejemplo. Entrenamos un modelo que predice si un motor fallará cuando se ponga en producción y sus métricas en el set de entrenamiento, como el F1-Score, son muy altas. Parece que funciona realmente bien. Sin embargo, al probarlo con el set de validación, observamos que sus métricas se desploman.",
            p3: (
                <>
                    ¿Qué ha pasado? La respuesta es un problema denominado <strong>sobreajuste (overfitting)</strong>.
                    Nuestro modelo no ha aprendido realmente de los datos, sino que los ha "memorizado". Por eso falla con
                    datos que no están en el set de entrenamiento.
                </>
            ),
            p4: "Aquí reside la importancia del set de validación: las métricas aplicadas a este set nos dirán si el modelo está generalizando bien.",
        },

        technique: {
            heading: "¿Cómo lo evitamos?",
            p1: (
                <>
                    Para evitar este problema existe un conjunto de técnicas denominado <strong>regularización</strong>. Su
                    objetivo es evitar que el modelo memorice el ruido de los datos y conseguir que generalice mejor. Entre
                    ellas destacan <strong>L1</strong>, <strong>L2</strong> y, en el caso de las redes neuronales,{" "}
                    <strong>dropout</strong>.
                </>
            ),
            p2: (
                <>
                    Por simplicidad, en esta sección exploraremos únicamente la regularización L2, también conocida como{" "}
                    <strong>Ridge</strong>. Esta técnica añade una penalización a la función de coste durante el
                    entrenamiento que crece con el tamaño de los pesos. Así, el modelo evita los pesos muy grandes, que
                    suelen hacerlo demasiado sensible a pequeños cambios en los datos.
                </>
            ),
            regression: "Regresión",
            classification: "Clasificación",
            terms: "El primer término es la función de coste que ya conoces y el segundo, la penalización. El bias normalmente no se penaliza.",
            lambda: (
                <>
                    La <strong>intensidad (λ)</strong> es el hiperparámetro que controla la regularización. Si vale 0, no hay
                    penalización; cuanto mayor es, más se reducen los pesos.
                </>
            ),
        },

        balance: {
            heading: "El equilibrio",
            p1: "Al aplicar regularización, aceptamos un error algo mayor en el set de entrenamiento a cambio de una mejor generalización con datos que el modelo no conoce.",
            p2: (
                <>
                    Si nos excedemos, provocaremos el problema contrario: el <strong>subajuste (underfitting)</strong>.
                    Habremos penalizado tanto los pesos que el error se disparará incluso en el set de entrenamiento.
                </>
            ),
            table: {
                situation: "Situación",
                training: "Error en entrenamiento",
                validation: "Error en validación",
                high: "Alto",
                low: "Bajo",
                underfitting: "Subajuste",
                good: "Buen ajuste",
                overfitting: "Sobreajuste",
            },
        },

        test: {
            heading: "La prueba de fuego: el set de test",
            p1: "Por último, no podemos olvidar nuestro set de test. Como no ha formado parte del entrenamiento ni de la validación, es el examen definitivo para evaluar el desempeño.",
            p2: "Si las métricas son buenas, podremos concluir que nuestro modelo generaliza bien y que el entrenamiento ha sido un éxito. Si no, deberemos reevaluar aspectos como la calidad del set de datos, el algoritmo utilizado o el proceso de entrenamiento en conjunto.",
        },

        yourTurn: {
            heading: "¡Ahora te toca a ti!",
            body: "En la siguiente sección vas a poder entrenar modelos de regresión y clasificación desde cero: elegirás la división adecuada del set de datos y los hiperparámetros correctos, evaluarás las métricas y, en definitiva, visualizarás en profundidad cada paso del entrenamiento y del proceso de inferencia.",
        },
    },

    playground: {
        reset: "Restablecer",

        regression: {
            title: "Juega con las métricas de regresión",
            subtitle: "Un modelo predice el precio de cinco viviendas a partir de sus metros cuadrados.",
            plotLabel: "Precio real de cada vivienda y recta del modelo",
            pointLabel: (area: number) => `Precio real de la vivienda de ${area} m², en miles de euros`,
            xLabel: "Superficie (m²)",
            yLabel: "Precio (miles de €)",
            price: (value: string) => `${value}\u00a0mil\u00a0€`,

            mae: {
                tab: "MAE",
                question: "¿Cuánto fallo de media?",
                how: "Arrastra los puntos arriba y abajo. Cada línea roja es un error: la distancia entre el precio real y el que predice la recta.",
                takeaway:
                    "El MAE es la media de esas distancias. Da igual que el modelo se pase o se quede corto: solo cuenta el tamaño del error.",
            },
            rmse: {
                tab: "RMSE",
                question: "¿Y si un fallo es mucho más grande que los demás?",
                how: "Cada error se dibuja ahora como un cuadrado. Prueba los dos casos de ejemplo y compara el RMSE con el MAE.",
                takeaway:
                    "Los dos casos tienen el mismo MAE, pero el RMSE es mucho mayor cuando todo el error se concentra en un solo fallo: al elevar al cuadrado, los errores grandes pesan más.",
                spread: "Errores repartidos",
                outlier: "Un solo error grande",
            },
            r2: {
                tab: "R²",
                question: "¿Mejora el modelo a quien responde siempre con la media?",
                how: "Mueve el peso y el bias de la recta. La línea discontinua es la media de los precios: compara los errores del modelo (rojo) con los de responder siempre con ella (naranja).",
                takeaway:
                    "Un 1 es un modelo perfecto y un 0 equivale a responder siempre con la media. Si el modelo predice aún peor que la media, el R² es negativo.",
                weight: "Peso (w)",
                bias: "Bias (b)",
                useMean: "Responder la media",
                useBest: "Mejor recta",
                modelError: "Error del modelo (suma de cuadrados)",
                meanError: "Error de la media (suma de cuadrados)",
                positive: (share: string) => `El modelo explica el ${share} de la varianza de los precios.`,
                zero: "El modelo no mejora a quien responde siempre con la media.",
                negative: "Negativo: el modelo predice peor que quien responde siempre con la media.",
                undefined: "no definido",
                undefinedNote: "Todos los precios son iguales, así que no hay varianza que explicar.",
            },
        },

        classification: {
            title: "Juega con las métricas de clasificación",
            subtitle: "Un modelo intenta detectar qué pacientes están enfermos.",

            accuracy: {
                tab: "Exactitud",
                question: "¿Es bueno un modelo con un 99\u00a0% de exactitud?",
                how: "Este modelo responde siempre \"sano\". Cambia cuántos de los 1000 pacientes están enfermos y observa la exactitud.",
                takeaway:
                    "Cuando una clase es muy poco frecuente, la exactitud puede ser altísima aunque el modelo no detecte ni un solo caso.",
                ill: "Pacientes enfermos",
                missed: "Enfermos no detectados",
                healthyTile: "Sano: acierta",
                illTile: "Enfermo: no lo detecta",
                tileNote: (n: number) => `Cada cuadro representa ${n} pacientes.`,
            },
            precision: {
                tab: "Precisión",
                question: "Siempre que el modelo predice \"enfermo\", ¿acierta?",
                how: "Arrastra el umbral: el modelo predice \"enfermo\" para los pacientes de la zona sombreada. La precisión solo mira a esos pacientes.",
                takeaway:
                    "Al subir el umbral, el modelo solo dice \"enfermo\" cuando está muy seguro, y la precisión suele subir. A cambio, se le escapan más enfermos.",
            },
            recall: {
                tab: "Sensibilidad",
                question: "De todos los enfermos, ¿a cuántos detecta?",
                how: "Arrastra el umbral: el modelo predice \"enfermo\" para los pacientes de la zona sombreada. La sensibilidad solo mira a los que están enfermos de verdad: los que quedan en gris son los que se le escapan.",
                takeaway:
                    "Al bajar el umbral se detectan más enfermos y la sensibilidad sube. A cambio, suele haber más falsas alarmas y la precisión baja.",
            },
            threshold: {
                label: "Umbral",
                axis: "Probabilidad de estar enfermo según el modelo",
                illRow: "Enfermos",
                healthyRow: "Sanos",
                hit: "Enfermo detectado",
                falseAlarm: "Falsa alarma",
                notFlagged: "El modelo predice \"sano\"",
                undefined: "no definida",
            },
            f1: {
                tab: "F1-Score",
                question: "¿Puede una métrica buena compensar a una mala?",
                how: "Mueve la precisión y la sensibilidad, y compara el F1-Score con la media normal.",
                takeaway:
                    "El F1-Score nunca supera a la media normal: la más baja de las dos tira de él hacia abajo. Para que sea alto, tienen que serlo ambas.",
                average: "Media normal",
            },
        },
    },
};
