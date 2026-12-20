
async function loadQuestions() {

    try {

        const data = await apiRequest("/questions");

        const container = document.getElementById("questions-container");

        container.innerHTML = "";

        data.questions.forEach(question => {

            const questionDiv = document.createElement("div");

            const title = document.createElement("h3");
            title.textContent = question.text;

            questionDiv.appendChild(title);

            question.question_options.forEach(option => {

                const label = document.createElement("label");

                const checkbox = document.createElement("input");

                checkbox.type = "checkbox";
                checkbox.name = `question-${question.id}`;
                checkbox.value = option.id;

                label.appendChild(checkbox);
                label.appendChild(
                    document.createTextNode(option.text)
                );

                questionDiv.appendChild(label);
                questionDiv.appendChild(
                    document.createElement("br")
                );

            });

            container.appendChild(questionDiv);

        });

    } catch (error) {

        console.error(error);

        alert(error.message);

    }
}


// Save answers
async function submitAnswers() {

    try {

        const checkboxes = document.querySelectorAll(
            'input[type="checkbox"]:checked'
        );

        const answersMap = {};

        checkboxes.forEach(checkbox => {

            const questionId = Number(
                checkbox.name.replace("question-", "")
            );

            if (!answersMap[questionId]) {
                answersMap[questionId] = [];
            }

            answersMap[questionId].push(
                Number(checkbox.value)
            );

        });

        const answers = Object.entries(answersMap).map(
            ([question_id, option_ids]) => ({
                question_id: Number(question_id),
                option_ids
            })
        );

        const data = await apiRequest("/questions/answers", {

            method: "POST",

            body: JSON.stringify({
                answers
            })

        });

        alert(data.message);

        window.location.href = "results.html";

    } catch (error) {

        alert(error.message);

    }
}
