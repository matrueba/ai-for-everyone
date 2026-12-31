import type { Dict } from "../../dict";

export const home: Dict["home"] = {
    title: "AI for Everyone",
    subtitle:
        "A fun, interactive journey through the inner workings of modern AI: Play, experiment, learn and understand the technology that is changing our world.",

    actions: {
        start: "Start the journey",
    },

    sections: {
        history: "Eight decades of ideas, winters and breakthroughs that led to today's LLMs.",
        train: "What it means for a model to “learn”: data, predictions, error and adjustment.",
        "gradient-descent": "Watch the algorithm walk down the cost surface until it reaches the minimum.",
        inference: "Use already-trained models to predict values and classify in real time.",
        evaluation: "How to measure whether a model works well on data it has never seen.",
        "model-training": "Train regression and classification models from scratch, making your own choices.",
        "unsupervised-intro": "What a model can learn when the data comes without the answer.",
        clustering: "How to group similar data without telling the model which groups exist.",
        "dimensionality-reduction": "How to summarize many features in just a few without losing what matters.",
        "neural-network": "Drag a point and see which neurons light up in a real network.",
        visualizer: "Inspect how tokens attend to each other, layer by layer and head by head.",
    },
};
