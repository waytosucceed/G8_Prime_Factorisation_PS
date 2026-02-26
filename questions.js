var questions = []
var i = 0
var count = 0
var score = 0
var Ansgiven = [] // This will be properly loaded from localStorage
var previousQuestionIndex = null
var topicName = ''
const submitSound = document.getElementById('submit-sound')

const uniqueKey = 'G8_Prime Factorisation'

// Helper function to save data in local storage under the unique key
function saveToLocalStorage (key, value) {
  let storageData = JSON.parse(localStorage.getItem(uniqueKey)) || {}
  storageData[key] = value
  localStorage.setItem(uniqueKey, JSON.stringify(storageData))
}

// Helper function to get data from local storage under the unique key
function getFromLocalStorage (key) {
  let storageData = JSON.parse(localStorage.getItem(uniqueKey)) || {}
  return storageData[key]
}

// Fetch the questions from the JSON file
fetch('questions.json')
  .then(response => response.json())
  .then(data => {
    // Get the selected topic from the URL
    const urlParams = new URLSearchParams(window.location.search)
    topicName = urlParams.get('topic')

    // Find the questions for the selected topic
    const selectedTopic = data.topics.find(t => t.heading === topicName)

    if (selectedTopic) {
      questions = selectedTopic.questions
      count = questions.length

      // Initialize Ansgiven array with proper length
      // Load previously saved answers from localStorage
      const savedAnswers = getFromLocalStorage('Ansgiven')
      if (savedAnswers && Array.isArray(savedAnswers) && savedAnswers.length === count) {
        Ansgiven = savedAnswers
      } else {
        // Initialize with null values for all questions
        Ansgiven = new Array(count).fill(null)
      }

      // Store total number of questions
      saveToLocalStorage(topicName + '_totalQuestions', count)

      // Load the heading from the selected topic
      document.getElementById('heading').innerText = topicName || 'PS'
      
      // Load current question index from localStorage if available
      const savedIndex = getFromLocalStorage('currentQuestionIndex')
      if (savedIndex !== undefined && savedIndex !== null && savedIndex < count) {
        i = savedIndex
      }
      
      loadButtons()
      loadQuestion(i)

      // Store topics in local storage for the results page
      const topics = JSON.parse(localStorage.getItem('topics')) || []
      if (!topics.find(t => t.heading === topicName)) {
        topics.push(selectedTopic)
        saveToLocalStorage('topics', topics)
      }
    } else {
      document.getElementById('heading').innerText = 'Topic not found'
      document.getElementById('buttonContainer').innerHTML =
        'No questions available for this topic.'
    }
  })

function loadButtons () {
  var buttonContainer = document.getElementById('buttonContainer')
  buttonContainer.innerHTML = '' // Clear previous buttons
  for (var j = 0; j < questions.length; j++) {
    var btn = document.createElement('button')
    btn.className = 'btnButton btn smallbtn'
    btn.innerHTML = 'Q' + (j + 1)
    btn.setAttribute('onclick', 'abc(' + (j + 1) + ')')

    // Check if the topic has been completed and disable the button if necessary
    if (getFromLocalStorage(topicName + '_completed')) {
      btn.classList.add('disabled-btn')
      btn.disabled = true
    }

    buttonContainer.appendChild(btn)
  }
  // Update button styles based on answered questions
  updateButtonStyles()
}
//////////////for rendering fraction inputs//////////////////

function renderQuestionText (questionParts, questionElement) {
  questionElement.innerHTML = '' // Clear old content

  questionParts.forEach(part => {
    if (typeof part === 'string') {
      // Create a temporary div to parse HTML content
      const tempDiv = document.createElement('div')
      tempDiv.innerHTML = part

      // If the string contains HTML tags, append as HTML
      if (part.includes('<') && part.includes('>')) {
        // Append all child nodes from the temporary div
        while (tempDiv.firstChild) {
          questionElement.appendChild(tempDiv.firstChild)
        }
      } else {
        // Plain text, append as text node
        questionElement.appendChild(document.createTextNode(part))
      }
    } else if (part.fraction) {
      const { whole, numerator, denominator } = part.fraction

      const span = document.createElement('span')
      span.className = 'mixed-fraction'

      if (whole !== undefined && whole !== '') {
        span.innerHTML = `
          <span class="whole">${whole}</span>
          <span class="fraction">
            <span class="numerator">${numerator}</span>
            <span class="denominator">${denominator}</span>
          </span>
        `
      } else {
  // Simple fraction ONLY (no whole, no space)
  span.innerHTML = `
    <span class="fraction">
      <span class="numerator">${numerator}</span>
      <span class="denominator">${denominator}</span>
    </span>
  `
}
      questionElement.appendChild(span)
    }
  })
}

function resetOptionsElement(optionsElement) {
  optionsElement.removeAttribute('style'); // 🔥 removes ALL inline styles
  optionsElement.className = '';            // reset classes
}


function loadQuestion (index) {
  var randomQuestion = questions[index]

  if (!randomQuestion) {
    console.error('No question found at index:', index)
    return
  }

  // Set question text
  var questionElement = document.getElementById('question')
  // questionElement.innerHTML = randomQuestion.question // Set the question text

  /////////////////Fraction format for questions////////////////

  if (Array.isArray(randomQuestion.question)) {
    renderQuestionText(randomQuestion.question, questionElement)
  } else {
    questionElement.innerHTML = randomQuestion.question
  }

  // Display question image in picdiv
  var picDiv = document.getElementById('picdiv')
  picDiv.innerHTML = '' // Clear previous content

  if (randomQuestion.image) {
    const element = document.querySelector('.question-image-area')
    element.style.display = 'block'
    picDiv.style.display = 'flex'
    const questionQuentent = document.querySelector('.question-content')
    questionQuentent.style.display = 'flex'
    var questionImage = document.createElement('img')
    questionImage.src = randomQuestion.image
    questionImage.alt = 'Question Image'
    questionImage.style.maxWidth = '100%'
    questionImage.style.maxHeight = '300px'
    questionImage.style.objectFit = 'contain'
    questionImage.style.borderRadius = '8px'
    picDiv.appendChild(questionImage)
  } else {
    // Display placeholder text if no image
    picDiv.style.display = 'none'
    const element = document.querySelector('.question-image-area')
    element.style.display = 'none'

    const questionQuentent = document.querySelector('.question-content')
    questionQuentent.style.display = 'block'
  }

  // Check if there is a sound associated with the question
  if (randomQuestion.questionSound) {
    var soundButton = document.createElement('button')
    soundButton.className = 'btn btn-sound'
    soundButton.innerText = '🔊 Play Sound'
    soundButton.onclick = function () {
      var sound = new Audio(randomQuestion.questionSound)
      sound.play()
    }
    questionElement.appendChild(soundButton)
  }

  // Get options element FIRST
var optionsElement = document.getElementById('options')
optionsElement.innerHTML = ''

// 🔥 RESET styles before LCM
resetOptionsElement(optionsElement);

// ✅ NOW this works
if (randomQuestion.type === "lcm-division") {
  renderLCMDivision(randomQuestion, optionsElement, index)
  updateButtonVisibility()
  updateButtonStyles()
  return
}
if (randomQuestion.type === "long-division") {
    renderLongDivision(randomQuestion, optionsElement, index)
    updateButtonVisibility()
    updateButtonStyles()
    return
  }

  // ✅ **NEW: CHECK FOR TREE TYPE**
  if (randomQuestion.type === "tree") {
    renderTreeQuestion(randomQuestion, optionsElement, index)
    updateButtonVisibility()
    updateButtonStyles()
    return
  }


  if (!(randomQuestion.input && Array.isArray(randomQuestion.input))) {
    // questionElement.innerHTML = randomQuestion.question // Set the question text only for regular questions

    if (Array.isArray(randomQuestion.question)) {
      renderQuestionText(randomQuestion.question, questionElement)
    } else {
      questionElement.innerHTML = randomQuestion.question
    }
  } else {
    questionElement.innerHTML = '' // Clear question text for input questions since it will be handled in loadInputQuestion
  }

  // Get options element
  var optionsElement = document.getElementById('options')
  optionsElement.innerHTML = '' // Clear existing options

  // Check if this question has input fields instead of options
  if (randomQuestion.input && Array.isArray(randomQuestion.input)) {
    // Handle input type questions
    loadInputQuestion(randomQuestion, optionsElement, index)
  } else if (randomQuestion.options) {
    // Handle regular option-based questions
    loadOptionQuestion(randomQuestion, optionsElement, index)
  }

  // Update button visibility based on whether an answer is selected
  updateButtonVisibility()
  // Update button styles
  updateButtonStyles()
  // Update the Next button or Submit Answers button
  updateButtonText()
}



function renderLCMDivision(question, optionsElement, index) {
  optionsElement.innerHTML = '';
  optionsElement.classList.add('input-question');

  const container = document.createElement('div');
  container.className = 'lcm-container';

  // ---------- TOP NUMBERS ----------
  // const headerRow = document.createElement('div');
  // headerRow.className = 'lcm-row header';

  // headerRow.appendChild(document.createElement('div'));

  question.numbers.forEach(num => {
    const cell = document.createElement('div');
    cell.className = 'lcm-cell';
    cell.textContent = num;
    // headerRow.appendChild(cell);
  });

  // container.appendChild(headerRow);

  // ---------- STEPS ----------
  let inputIndex = 0;

  question.steps.forEach((step, stepIndex) => {
  const row = document.createElement('div');
  row.className = 'lcm-row';

  // 🔥 REMOVE bottom border for LAST lcm-row
  if (stepIndex === question.steps.length - 1) {
    row.style.borderBottom = 'none';
  }

    // Divisor column
    const divisorCell = document.createElement('div');
    divisorCell.className = 'lcm-divisor';

    if (step.divisor === "_") {
      divisorCell.appendChild(createLCMInput(index, inputIndex++));
    } else if (step.divisor !== null) {
      divisorCell.textContent = step.divisor;
    }

    row.appendChild(divisorCell);

    // Value cells
    step.values.forEach(val => {
      const cell = document.createElement('div');
      cell.className = 'lcm-cell';

      if (val === "_") {
        cell.appendChild(createLCMInput(index, inputIndex++));
      } else {
        cell.textContent = val;
      }

      row.appendChild(cell);
    });

    container.appendChild(row);
  });

 // ---------- RESULT ROW (HCF / LCM) ----------
if ("lcm" in question) {
  const resultRow = document.createElement('div');
  resultRow.className = 'lcm-result';

  resultRow.innerHTML = `<strong>HCF = </strong>`;
  resultRow.appendChild(createLCMInput(index, inputIndex++));

  container.appendChild(resultRow);
}

// ---------- PRIME FACTORIZATION ----------
// ---------- PRIME FACTORIZATION ----------
if (Array.isArray(question["Prime factorization"])) {

  const pfWrapper = document.createElement('div');
  pfWrapper.className = 'prime-factorization';

  // Label
  const label = document.createElement('strong');
  label.innerText = 'Prime factorization: ';
  pfWrapper.appendChild(label);

  let pfInputIndex = container.querySelectorAll('.lcm-input').length;

  question["Prime factorization"].forEach((item, idx) => {

    if (item === "_") {
      pfWrapper.appendChild(createLCMInput(index, pfInputIndex++));
    } else {
      const span = document.createElement('span');
      span.innerText = item;
      pfWrapper.appendChild(span);
    }

    // Add × only BETWEEN inputs
    if (idx > 0 && idx < question["Prime factorization"].length - 1) {
      pfWrapper.appendChild(document.createTextNode(' × '));
    }
  });

  container.appendChild(document.createElement('hr'));
  container.appendChild(pfWrapper);
}




  optionsElement.appendChild(container);

  restoreLCMAnswers(index);
}

function createLCMInput(qIndex, ansIndex) {
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'answer-input lcm-input';
  input.dataset.q = qIndex;
  input.dataset.a = ansIndex;

  input.addEventListener('input', () => {
    handleLCMInputChange(qIndex);
  });

  return input;
}


function handleLCMInputChange(qIndex) {
  const inputs = document.querySelectorAll('.lcm-input');
  const values = [];

  inputs.forEach(inp => values.push(inp.value.trim()));
  Ansgiven[qIndex] = values;

  saveToLocalStorage('Ansgiven', Ansgiven);

  document.getElementById('subbtn').style.display = 'inline-block';
  document.getElementById('nextbtn').style.display = 'none';
}

function restoreLCMAnswers(index) {
  if (!Ansgiven[index]) return;

  const inputs = document.querySelectorAll('.lcm-input');
  inputs.forEach((inp, i) => {
    if (Ansgiven[index][i] !== undefined) {
      inp.value = Ansgiven[index][i];
    }
  });
}
//bhanu added start here 
// ============================================
// LONG DIVISION RENDER FUNCTION
// ============================================

// Global variables for tree inputs
var treeInputs = []
var renderedTreeRoot = []

function renderLongDivision(q, optionsElement, index) {
  optionsElement.innerHTML = '';
  optionsElement.classList.add('input-question');

  const container = document.createElement('div');
  container.className = 'long-division-container';
  container.style.display = 'flex';
  container.style.flexDirection = 'column';
  container.style.alignItems = 'center';
  container.style.marginTop = '30px';

  let html = '';
  let inputIndex = 0;

  html += `<div style="display:flex; justify-content:center; margin:30px 0;">`;
  html += `<table class="euclid-table">`;

  let shift = 0;
  let skipMainRow = false;

  for (let stepIndex = 0; stepIndex < q.steps.length; stepIndex++) {
    let step = q.steps[stepIndex];
    let rawDivisor = step.divisor;
    let rawDividend = step.dividend;

    let divisor = rawDivisor;
    let dividend = rawDividend;

    if (stepIndex > 0) {
      const prevStep = q.steps[stepIndex - 1];
      if (rawDivisor === undefined) {
        divisor = prevStep.remainder;
      }
      if (rawDividend === undefined) {
        dividend = prevStep.divisor;
      }
    }

    if (!skipMainRow) {
      html += `<tr>`;

      for (let i = 0; i < shift; i++) {
        html += `<td></td>`;
      }

      // Divisor
      html += `<td class="divisor">${
        divisor === "_"
          ? `<input class="answer-input long-div-input" data-q="${index}" data-a="${inputIndex++}" />`
          : (divisor ?? "")
      }</td>`;

      html += `<td class="bracket">)</td>`;

      // Dividend
      html += `<td class="dividend">${
        dividend === "_"
          ? `<input class="answer-input long-div-input" data-q="${index}" data-a="${inputIndex++}" />`
          : (dividend ?? "")
      }</td>`;

      html += `<td class="bracket">(</td>`;

      // Quotient
      html += `<td class="quotient">${
        step.quotient === "_"
          ? `<input class="answer-input long-div-input" data-q="${index}" data-a="${inputIndex++}" />`
          : (step.quotient ?? "")
      }</td>`;

      html += `</tr>`;
    } else {
      skipMainRow = false;
    }

    // Subtract row
    if (step.subtract !== undefined) {
      html += `<tr>`;
      for (let i = 0; i < shift + 2; i++) {
        html += `<td></td>`;
      }
      html += `<td class="subtract">${
        step.subtract === "_"
          ? `<input class="answer-input long-div-input" data-q="${index}" data-a="${inputIndex++}" />`
          : step.subtract
      }</td>`;
      html += `</tr>`;
    }

    // Remainder + next division
    if (step.remainder !== undefined) {
      html += `<tr>`;
      for (let i = 0; i < shift + 2; i++) {
        html += `<td></td>`;
      }

      const nextStep = q.steps[stepIndex + 1];

      if (nextStep) {
        if (nextStep.divisor === "_") {
          html += `<td class="divisor">
            <input class="answer-input long-div-input" data-q="${index}" data-a="${inputIndex++}" />
          </td>`;
        } else {
          html += `<td class="divisor">${step.remainder}</td>`;
        }

        html += `<td class="bracket">)</td>`;

        html += `<td class="dividend">${
          nextStep.dividend === "_"
            ? `<input class="answer-input long-div-input" data-q="${index}" data-a="${inputIndex++}" />`
            : (nextStep.dividend ?? "")
        }</td>`;

        html += `<td class="bracket">(</td>`;

        html += `<td class="quotient">${
          nextStep.quotient === "_"
            ? `<input class="answer-input long-div-input" data-q="${index}" data-a="${inputIndex++}" />`
            : (nextStep.quotient ?? "")
        }</td>`;

        skipMainRow = true;
      } else {
        html += `<td class="remainder">${
          step.remainder === "_"
            ? `<input class="answer-input long-div-input" data-q="${index}" data-a="${inputIndex++}" />`
            : step.remainder
        }</td>`;
      }

      html += `</tr>`;
    }

    shift += 2;
  }

  html += `</table></div>`;

  // HCF input if exists
  if (q.hcf !== undefined) {
    html += `
      <div style="text-align:center; font-size:1.6em; margin-top:20px;">
        <strong>HCF = </strong>
        <input 
          type="text"
          class="answer-input long-div-input hcf-input"
          data-q="${index}"
          data-a="hcf"
        />
      </div>
    `;
  }

  container.innerHTML = html;
  optionsElement.appendChild(container);

  // Restore previous answers
  restoreLongDivisionAnswers(index);

  // Add event listeners
  const inputs = container.querySelectorAll('.long-div-input');
  inputs.forEach(input => {
    input.addEventListener('input', () => handleLongDivisionInputChange(index));
  });
}

function handleLongDivisionInputChange(qIndex) {
  const inputs = document.querySelectorAll('.long-div-input');
  const values = [];

  inputs.forEach(inp => {
    if (inp.classList.contains('hcf-input')) {
      values.push({ type: 'hcf', value: inp.value.trim() });
    } else {
      values.push(inp.value.trim());
    }
  });

  // ⭐ Store answer data with placeholder for image
  Ansgiven[qIndex] = {
    type: 'long-division',
    values: values,
    image: null // Will be captured on submit
  };

  saveToLocalStorage('Ansgiven', Ansgiven);

  document.getElementById('subbtn').style.display = 'inline-block';
  document.getElementById('nextbtn').style.display = 'none';
}

function restoreLongDivisionAnswers(index) {
  if (!Ansgiven[index]) return;

  const saved = Ansgiven[index];
  
  // Handle new object structure
  const values = saved.type === 'long-division' ? saved.values : saved;
  
  if (!Array.isArray(values)) return;

  const inputs = document.querySelectorAll('.long-div-input');

  inputs.forEach((inp, i) => {
    if (inp.classList.contains('hcf-input')) {
      const hcfData = values.find(item => item && item.type === 'hcf');
      if (hcfData) inp.value = hcfData.value;
    } else if (values[i] !== undefined) {
      const val = typeof values[i] === 'object' ? values[i].value : values[i];
      inp.value = val || '';
    }
  });
}

// ============================================
// CAPTURE LONG DIVISION AS IMAGE
// ============================================

async function captureLongDivisionImage() {
  const container = document.querySelector('.long-division-container');
  
  if (!container) {
    console.error('❌ Long division container not found');
    return null;
  }

  try {
    // Wait a bit for rendering to complete
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Use html2canvas to capture the container
    const canvas = await html2canvas(container, {
      scale: 2, // Higher quality
      backgroundColor: '#ffffff',
      logging: false,
      windowWidth: container.scrollWidth,
      windowHeight: container.scrollHeight
    });
    
    // Convert to base64 image
    const imageData = canvas.toDataURL('image/png');
    console.log('✅ Image captured successfully, size:', imageData.length);
    return imageData;
  } catch (error) {
    console.error('❌ Error capturing division image:', error);
    return null;
  }
}

// ============================================
// TREE RENDER FUNCTION
// ============================================

function renderTreeQuestion(q, optionsElement, index) {
  treeInputs = [];
  renderedTreeRoot = [];

  optionsElement.innerHTML = '';
  optionsElement.classList.add('input-question');

  const container = document.createElement('div');
  container.className = 'tree-question-container';
  container.style.display = 'flex';
  container.style.flexDirection = 'column';
  container.style.alignItems = 'center';

  let html = `
    <div id="treeSVGWrapper"
       style="
         display:flex;
         justify-content:center;
         align-items:flex-start;
         gap:40px;
         width:100%;
         margin-top:20px;
       ">
    </div>
  `;

  // HCF input if exists
  if (q.hcf !== undefined) {
    const questionText = q.hcf.question2 || "HCF = ___";
    html += `
      <div class="questionText" style="text-align:center; margin-top:20px; font-size:2rem;">
        ${questionText.replace(
          "___",
          `<input 
            type="text"
            class="answer-input tree-hcf-input"
            data-q="${index}"
          />`
        )}
      </div>
    `;
  }

  container.innerHTML = html;
  optionsElement.appendChild(container);

  // Draw tree(s)
  if (q.trees) {
    q.trees.forEach(treeObj => {
      drawTreeSVG(treeObj.tree, index);
    });
  } else if (q.tree) {
    drawTreeSVG(q.tree, index);
  }

  // Restore previous answers
  restoreTreeAnswers(index);

  // Add event listeners
  treeInputs.forEach(item => {
    item.element.addEventListener('input', () => handleTreeInputChange(index));
  });

  const hcfInput = document.getElementById('tree-hcf-input');
  if (hcfInput) {
    hcfInput.addEventListener('input', () => handleTreeInputChange(index));
  }
}

function drawTreeSVG(treeData, qIndex) {
  const width = 450;
  const levelGap = 90;
  const nodeRadius = 25;

  const nodes = [];
  const links = [];

  let xCounter = 0;

  function layout(node, depth = 0, parent = null) {
    const current = {
      value: node.value,
      answer: node.answer,
      depth,
      parent,
      children: [],
      x: 0,
      y: depth * levelGap + 40
    };

    nodes.push(current);

    if (!node.children || node.children.length === 0) {
      current.x = xCounter * 80 + 60;
      xCounter++;
    } else {
      const childPositions = [];
      node.children.forEach(child => {
        const childNode = layout(child, depth + 1, current);
        current.children.push(childNode);
        links.push({ parent: current, child: childNode });
        childPositions.push(childNode.x);
      });
      current.x = (Math.min(...childPositions) + Math.max(...childPositions)) / 2;
    }

    return current;
  }

  const root = layout(treeData);
  renderedTreeRoot.push(root);

  const height = Math.max(...nodes.map(n => n.y)) + 80;

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("width", "100%");
  svg.setAttribute("height", height);
  svg.setAttribute("preserveAspectRatio", "xMidYMid meet");

  // Draw lines
  links.forEach(link => {
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", link.parent.x);
    line.setAttribute("y1", link.parent.y + nodeRadius);
    line.setAttribute("x2", link.child.x);
    line.setAttribute("y2", link.child.y - nodeRadius);
    line.setAttribute("stroke", "black");
    line.setAttribute("stroke-width", "2");
    svg.appendChild(line);
  });

  // Draw nodes
  nodes.forEach(node => {
    const group = document.createElementNS("http://www.w3.org/2000/svg", "g");

    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("cx", node.x);
    circle.setAttribute("cy", node.y);
    circle.setAttribute("r", nodeRadius);
    circle.setAttribute("fill", "white");
    circle.setAttribute("stroke", "black");
    circle.setAttribute("stroke-width", "2");
    node.circle = circle;
    group.appendChild(circle);

    // Input or text
    if (node.value === "" || node.value === "_" || node.value == null) {
      const foreign = document.createElementNS("http://www.w3.org/2000/svg", "foreignObject");
      foreign.setAttribute("x", node.x - 20);
      foreign.setAttribute("y", node.y - 15);
      foreign.setAttribute("width", 40);
      foreign.setAttribute("height", 30);

      const input = document.createElement("input");
      input.type = "text";
      input.className = "answer-input tree-input";
      input.style.width = "38px";
      input.style.textAlign = "center";
      input.style.border = "2px solid transparent";
      input.style.outline = "none";
      input.style.fontWeight = "bold";
      input.dataset.q = qIndex;

      treeInputs.push({
        element: input,
        answer: node.answer,
        node: node
      });

      foreign.appendChild(input);
      group.appendChild(foreign);
    } else {
      const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
      text.setAttribute("x", node.x);
      text.setAttribute("y", node.y + 5);
      text.setAttribute("text-anchor", "middle");
      text.textContent = node.value;
      group.appendChild(text);
    }

    svg.appendChild(group);
  });

  document.getElementById("treeSVGWrapper").appendChild(svg);
}

function handleTreeInputChange(qIndex) {
  const values = {
    type: 'tree',
    inputs: [],
    hcf: null,
    image:null
  };

  treeInputs.forEach(item => {
    values.inputs.push({
      value: item.element.value.trim(),
      answer: item.answer
    });
  });

  const hcfInput = document.querySelector('.tree-hcf-input');
  if (hcfInput) {
    values.hcf = hcfInput.value.trim();
  }

  Ansgiven[qIndex] = values;
  saveToLocalStorage('Ansgiven', Ansgiven);

  document.getElementById('subbtn').style.display = 'inline-block';
  document.getElementById('nextbtn').style.display = 'none';
}

function restoreTreeAnswers(index) {
  if (!Ansgiven[index] || Ansgiven[index].type !== 'tree') return;

  const saved = Ansgiven[index];

  // Restore tree inputs
  if (saved.inputs) {
    treeInputs.forEach((item, i) => {
      if (saved.inputs[i]) {
        item.element.value = saved.inputs[i].value || '';
      }
    });
  }

  // Restore HCF
  const hcfInput = document.querySelector('.tree-hcf-input');
  if (hcfInput && saved.hcf) {
    hcfInput.value = saved.hcf;
  }
}

// ============================================
// CAPTURE TREE AS IMAGE
// ============================================

async function captureTreeImage() {
  const treeSVGWrapper = document.getElementById('treeSVGWrapper');
  const container = document.querySelector('.tree-question-container');
  
  if (!container || !treeSVGWrapper) {
    console.error('❌ Tree container not found');
    return null;
  }

  try {
    // ⭐ STEP 1: Collect all input values and their positions
    const inputData = [];
    treeInputs.forEach(item => {
      const input = item.element;
      const value = input.value.trim();
      
      // Get the foreignObject parent
      const foreignObject = input.parentElement;
      
      inputData.push({
        input: input,
        foreignObject: foreignObject,
        value: value,
        answer: item.answer,
        node: item.node
      });
    });
    
    // Also handle HCF input
    const hcfInput = document.querySelector('.tree-hcf-input');
    let hcfValue = null;
    let hcfParent = null;
    
    if (hcfInput) {
      hcfValue = hcfInput.value.trim();
      hcfParent = hcfInput.parentElement;
    }
    
    // ⭐ STEP 2: Replace inputs with SVG text elements
    inputData.forEach(data => {
      if (data.value) {
        // Create SVG text element
        const svgNS = "http://www.w3.org/2000/svg";
        const text = document.createElementNS(svgNS, "text");
        
        // Get position from foreignObject
        const x = parseFloat(data.foreignObject.getAttribute('x')) + 20; // Center
        const y = parseFloat(data.foreignObject.getAttribute('y')) + 20; // Center
        
        text.setAttribute('x', x);
        text.setAttribute('y', y);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('font-size', '14');
        text.setAttribute('font-weight', 'bold');
        text.textContent = data.value;
        
        // Hide input, add text
        data.foreignObject.style.display = 'none';
        data.tempText = text;
        
        // Add to SVG (find the parent SVG)
        const svg = data.foreignObject.closest('svg');
        if (svg) {
          svg.appendChild(text);
        }
      }
    });
    
    // Replace HCF input with text
    let hcfTextElement = null;
    if (hcfInput && hcfValue) {
      hcfTextElement = document.createElement('span');
      hcfTextElement.textContent = hcfValue;
      hcfTextElement.style.fontWeight = 'bold';
      hcfTextElement.style.fontSize = '2rem';
      hcfInput.style.display = 'none';
      hcfParent.appendChild(hcfTextElement);
    }
    
    // Wait for rendering
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // ⭐ STEP 3: Capture the image
    const canvas = await html2canvas(container, {
      scale: 2,
      backgroundColor: '#ffffff',
      logging: false,
      windowWidth: container.scrollWidth,
      windowHeight: container.scrollHeight
    });
    
    const imageData = canvas.toDataURL('image/png');
    
    // ⭐ STEP 4: Restore original inputs
    inputData.forEach(data => {
      data.foreignObject.style.display = '';
      if (data.tempText && data.tempText.parentElement) {
        data.tempText.parentElement.removeChild(data.tempText);
      }
    });
    
    // Restore HCF input
    if (hcfInput) {
      hcfInput.style.display = '';
      if (hcfTextElement && hcfTextElement.parentElement) {
        hcfTextElement.parentElement.removeChild(hcfTextElement);
      }
    }
    
    console.log('✅ Tree image captured successfully, size:', imageData.length);
    return imageData;
    
  } catch (error) {
    console.error('❌ Error capturing tree image:', error);
    return null;
  }
}

//bhanu addded end here 

function normalizeNumber(value) {
  if (value === null || value === undefined) return '';
  return value
    .toString()
    .replace(/,/g, '') // remove commas
    .trim()
    .toLowerCase();
}
//bhanu added
function checkAnswerMatch(correctAnswers, givenAnswers, unorderedIndices = []) {
  if (!Array.isArray(givenAnswers) || givenAnswers.length !== correctAnswers.length) {
    return false;
  }

  // Create a copy of arrays to work with
  const correct = [...correctAnswers];
  const given = [...givenAnswers];

  // Check ordered indices first (indices NOT in unorderedIndices)
  for (let i = 0; i < correct.length; i++) {
    if (!unorderedIndices.includes(i)) {
      // This index must match exactly
      if (normalizeNumber(given[i]) !== normalizeNumber(correct[i])) {
        return false;
      }
    }
  }

  // Now check unordered indices
  if (unorderedIndices.length > 0) {
    // Get values at unordered positions from both arrays
    const correctUnordered = unorderedIndices.map(idx => normalizeNumber(correct[idx]));
    const givenUnordered = unorderedIndices.map(idx => normalizeNumber(given[idx]));

    // Sort both arrays and compare
    correctUnordered.sort();
    givenUnordered.sort();

    for (let i = 0; i < correctUnordered.length; i++) {
      if (correctUnordered[i] !== givenUnordered[i]) {
        return false;
      }
    }
  }

  return true;
}
//bhanu ended

function addSupInputField(container) {
  const sup = document.createElement('sup');

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'answer-input sup-input';

  sup.appendChild(input);
  container.appendChild(sup);

  input.addEventListener('input', handleInputAnswerChange);
}


function loadInputQuestion(randomQuestion, optionsElement, index) {
  // Set up styling for input questions
  optionsElement.innerHTML = '';
  optionsElement.style.display = 'flex';
  optionsElement.style.flexDirection = 'column';
  optionsElement.style.alignItems = 'center';
  optionsElement.classList.add('input-question');

  // Create a container for the question with embedded inputs
  var questionContainer = document.createElement('div');
  questionContainer.className = 'question-container';
  questionContainer.style.display = 'flex';
  questionContainer.style.flexWrap = 'wrap';
  questionContainer.style.justifyContent = 'center';
  questionContainer.style.alignItems = 'center';
  questionContainer.style.gap = '5px';
  questionContainer.style.fontSize = '2.8rem';
  questionContainer.style.textAlign = 'center';
  questionContainer.style.fontWeight = '600';
  questionContainer.style.fontFamily = "'Comic Neue', 'Itim', cursive";

  let inputIndex = 0;

  // Check if question is an array (contains fractions) or a string
  if (Array.isArray(randomQuestion.question)) {
    // Handle array format with fractions
    randomQuestion.question.forEach(part => {
      if (typeof part === 'string') {
        // Split string parts by "______" and process each piece
        let stringParts = part.split('______');
        
        stringParts.forEach((stringPart, idx) => {
          if (stringPart) {
            // Check if the string part contains <br> tags
            if (stringPart.includes('<br>')) {
              // Split by <br> and handle each segment
              let brParts = stringPart.split('<br>');
              brParts.forEach((brPart, brIdx) => {
                if (brPart.trim()) {
                  let span = document.createElement('span');
                  span.innerHTML = brPart;
                  questionContainer.appendChild(span);
                }
                
                // Add line break if not the last part
                if (brIdx < brParts.length - 1) {
                  let br = document.createElement('br');
                  questionContainer.appendChild(br);
                  
                  // Add a flex-basis to force new line
                  let lineBreak = document.createElement('div');
                  lineBreak.style.flexBasis = '100%';
                  lineBreak.style.height = '0';
                  questionContainer.appendChild(lineBreak);
                }
              });
            } else {
              // Add text part normally
              let span = document.createElement('span');
              span.innerHTML = stringPart;
              questionContainer.appendChild(span);
            }
          }
          
         // Add input ONLY if this is NOT the last split part
if (idx < stringParts.length - 1 && inputIndex < randomQuestion.input.length) {

  // Detect if the blank belongs to <sup>...</sup>
 // Detect ONLY if the blank is inside <sup>______</sup>
const isSupBlank =
  stringPart.includes('<sup>') &&
  part.includes('<sup>______</sup>');

if (isSupBlank) {
  addSupInputField(questionContainer);
} else {
  addInputField(questionContainer, randomQuestion.input[inputIndex]);
}


  inputIndex++;
}


        });
      } else if (part.fraction) {
        // Handle fraction part - check for "______" in fraction components
        const { whole, numerator, denominator } = part.fraction;
        const span = document.createElement('span');
        span.className = 'mixed-fraction';

        let wholeContent = '';
        let numeratorContent = '';
        let denominatorContent = '';

        // Handle whole number
        if (whole !== undefined && whole !== '') {
          if (whole === '______') {
            // Create input for whole number
            let wholeInput = createInputElement(randomQuestion.input[inputIndex]);
            span.appendChild(document.createTextNode(' '));
            span.appendChild(wholeInput);
            inputIndex++;
          } else {
            wholeContent = `<span class="whole">${whole}</span>`;
          }
        } else {
          wholeContent = '<span class="whole">&nbsp;</span>';
        }

        // Handle numerator
        if (numerator === '______') {
          // Create input for numerator
          let numeratorInput = createInputElement(randomQuestion.input[inputIndex]);
          numeratorInput.style.width = '80px';
          numeratorInput.style.maxWidth = '80px';
          
          span.innerHTML = wholeContent + '<span class="fraction"><span class="numerator"></span><span class="denominator">' + denominator + '</span></span>';
          
          // Insert the input into the numerator span
          let numeratorSpan = span.querySelector('.numerator');
          numeratorSpan.appendChild(numeratorInput);
          inputIndex++;
        } else {
          numeratorContent = numerator;
        }

        // Handle denominator
        if (denominator === '______') {
          // Create input for denominator
          let denominatorInput = createInputElement(randomQuestion.input[inputIndex]);
          denominatorInput.style.width = '80px';
          denominatorInput.style.maxWidth = '80px';
          
          if (numerator !== '______') {
            span.innerHTML = wholeContent + '<span class="fraction"><span class="numerator">' + numerator + '</span><span class="denominator"></span></span>';
            
            // Insert the input into the denominator span
            let denominatorSpan = span.querySelector('.denominator');
            denominatorSpan.appendChild(denominatorInput);
          }
          inputIndex++;
        }

        // If neither numerator nor denominator is an input, use standard HTML
        if (numerator !== '______' && denominator !== '______') {
          span.innerHTML = wholeContent + '<span class="fraction"><span class="numerator">' + numerator + '</span><span class="denominator">' + denominator + '</span></span>';
        }

        questionContainer.appendChild(span);
      }
    });
  } else {
    // Handle string format (original logic with <br> support)
    let questionText = randomQuestion.question;
    
    // First, split by <br> to handle line breaks
    let brParts = questionText.split('<br>');
    
    brParts.forEach((brPart, brIdx) => {
      if (brPart.trim()) {
        // Now split each part by "______" for inputs
        let stringParts = brPart.split('______');
        
        stringParts.forEach((part, idx) => {
          // Add the text part
          if (part) {
            let span = document.createElement('span');
            span.innerHTML = part;
            questionContainer.appendChild(span);
          }

          // Add an input field if there's a corresponding input
          if (idx < stringParts.length - 1 && inputIndex < randomQuestion.input.length) {
            addInputField(questionContainer, randomQuestion.input[inputIndex]);
            inputIndex++;
          }
        });
      }
      
      // Add line break if not the last part
      if (brIdx < brParts.length - 1) {
        let br = document.createElement('br');
        questionContainer.appendChild(br);
        
        // Add a flex-basis to force new line
        let lineBreak = document.createElement('div');
        lineBreak.style.flexBasis = '100%';
        lineBreak.style.height = '0';
        questionContainer.appendChild(lineBreak);
      }
    });
  }

  optionsElement.appendChild(questionContainer);

  // Restore previous answers
  var previouslyEntered = Ansgiven[index];
  if (previouslyEntered && Array.isArray(previouslyEntered)) {
    let inputs = questionContainer.querySelectorAll('.answer-input');
    inputs.forEach((input, idx) => {
      if (previouslyEntered[idx] !== undefined) {
        input.value = previouslyEntered[idx];
      }
    });
  }
}

// Helper function to create and add input fields
function addInputField(container, inputField) {
  let inputElement = createInputElement(inputField);
  container.appendChild(inputElement);
}

// Helper function to create input element
function createInputElement(inputField) {
  let inputElement = document.createElement('input');
  inputElement.type = 'text';
  inputElement.className = 'answer-input';
  // inputElement.placeholder = inputField.operand; 
  inputElement.style.padding = '1px';
  inputElement.style.fontSize = '1em';
  inputElement.style.border = '2px solid #ccc';
  inputElement.style.borderRadius = '6px';
  inputElement.style.textAlign = 'center';
  inputElement.style.width = '70px';
  inputElement.style.maxWidth = '70px';

  // Event listener to capture changes
  inputElement.addEventListener('input', function() {
    handleInputAnswerChange();
  });

  return inputElement;
}

function loadOptionQuestion (randomQuestion, optionsElement, index) {
  // Check if any option has an image
  var hasImageOptions = randomQuestion.options.some(option => option.image)
  var hasTextOnlyOptions = randomQuestion.options.every(option => !option.image)

  // Apply layout based on content
  if (hasImageOptions) {
    optionsElement.style.display = 'grid'
    optionsElement.style.gridTemplateColumns = 'repeat(2, 1fr)' // Two columns per row
    optionsElement.style.gap = '1rem' // Space between grid items
    optionsElement.style.justifyContent = 'center'
    optionsElement.classList.remove('text-only')
  } else if (hasTextOnlyOptions) {
    optionsElement.classList.add('text-only')
    optionsElement.classList.remove('input-question')
  }

  var selectedLi = null
  var defaultBackgroundColor = '#699e19'

  // Iterate through the options and display them
  randomQuestion.options.forEach(function (option, idx) {
    var li = document.createElement('li')
    li.classList.add('option-container')
    li.setAttribute('onclick', 'optionContainer()')
    li.onclick = function () {
      // If there is already a selected li, remove its style
      if (selectedLi) {
        selectedLi.style.border = ''
      }

      

      // Update the selectedLi variable to the currently clicked li
      selectedLi = li
    }

    // Create the radio button for the option
    var radioButton = document.createElement('input')
    radioButton.type = 'radio'
    radioButton.name = 'answer'
    radioButton.value = idx
    radioButton.style.display = 'none' // Hide the radio button

    if (option.image) {
      // Create the image element for the option
      var optionWithImage = document.getElementById('options')
      optionWithImage.style.gap = '1rem'
      var optionImage = document.createElement('img')
      optionImage.src = option.image
      optionImage.alt = 'Option Image'
      optionImage.style.width = '100%'
      optionImage.style.maxWidth = '450px'
      optionImage.style.height = 'auto'
      // optionImage.style.borderRadius = "12px";
      optionImage.style.cursor = 'pointer'

      optionImage.onclick = function () {
    radioButton.checked = true

    // Remove border from all images
    optionsElement.querySelectorAll("img").forEach(img => {
        img.style.border = "none";
    });

    // Highlight currently selected image
    optionImage.style.border = "3px solid #007bff";

    handleAnswerChange();
};


      optionImage.onmouseover = function () {
        if (option.sound) {
          playOptionSound(option.sound)
        }
      }

      optionImage.onmouseout = function () {
        if (!radioButton.checked) {
          optionImage.style.border = 'none'
        }
      }

      // Append the image to the list item
      li.appendChild(optionImage)
    } else {
      var selectedButton = null
      var defaultBackgroundColor = '#699e19'

      var optionWithText = document.getElementById('options')
      optionWithText.style.display = 'grid'
      // optionWithText.style.flexDirection = "column";

      var optionTextButton = document.createElement('button')

      optionTextButton.className = 'btnOption'
      // optionTextButton.innerHTML = option.text

      //////////////// for Inserting fraction in options ///////////////
      if (option.fraction) {
        const { whole, numerator, denominator } = option.fraction
        optionTextButton.innerHTML = `
    <span class="mixed-fraction">
      <span class="whole">${whole}</span>
      <span class="fraction">
        <span class="numerator">${numerator}</span>
        <span class="denominator">${denominator}</span>
      </span>
    </span>
  `
      } else {
        optionTextButton.innerHTML = option.text
      }
      // optionTextButton.style.marginBottom = "20px";
      optionTextButton.onclick = function () {
        radioButton.checked = true // Select the corresponding radio button

        // Reset all option buttons
        var allOptionButtons = document.querySelectorAll('.btnOption')
        allOptionButtons.forEach(btn => {
          btn.style.backgroundColor = ''
          btn.style.border = ''
        })

        // Highlight selected button
        optionTextButton.style.backgroundColor = '#e3f2fd'
        optionTextButton.style.border = '2px solid #007bff'
        optionTextButton.style.color = 'black'

        selectedButton = optionTextButton
        handleAnswerChange() // Call the answer change handler
      }

      // Append the text button to the list item
      li.appendChild(optionTextButton)
    }

    // Append the radio button to the list item
    li.appendChild(radioButton)

    // Append the list item to the options container
    optionsElement.appendChild(li)
  })

  // Restore previously selected answer if exists
var previouslySelected = Ansgiven[index];
if (previouslySelected !== null && previouslySelected !== undefined) {
    var previouslySelectedElement = optionsElement.querySelector(
        'input[name="answer"][value="' + previouslySelected + '"]'
    );

    if (previouslySelectedElement) {
        previouslySelectedElement.checked = true;

        var previouslySelectedLi = previouslySelectedElement.closest('li');

        if (previouslySelectedLi) {

            // Highlight TEXT option
            var textButton = previouslySelectedLi.querySelector('.btnOption');
            if (textButton) {
                textButton.style.backgroundColor = '#e3f2fd';
                textButton.style.border = '2px solid #007bff';
                textButton.style.color = 'black';
            }

            // Highlight IMAGE option (THIS WAS MISSING)
            var img = previouslySelectedLi.querySelector("img");
            if (img) {
                img.style.border = "3px solid #007bff";
            }
        }
    }
}

}

function handleInputAnswerChange () {
  // Auto-save the current answer when input changes
  saveCurrentAnswer()
  
  // Show the Submit Answer button and hide the Next button when input is entered
  document.getElementById('subbtn').style.display = 'inline-block'
  document.getElementById('nextbtn').style.display = 'none'
}

function playOptionSound (option) {
  var sound = new Audio(option)
  sound.play()
}

function capitalizeFirstLetter (string) {
  return string.charAt(0).toUpperCase() + string.slice(1)
}

function getOptionLabel (option) {
  // ⭐ Safety check - if option is undefined/null, return empty
  if (!option || option === null || option === undefined) {
    return '';
  }
  
  if (option.endsWith && option.endsWith('.mp3')) {
    var label = option.split('/').pop().replace('.mp3', '')
    return capitalizeFirstLetter(label)
  }
  return option.text || option
}

function handleAnswerChange () {
  // Auto-save the current answer when option is selected
  saveCurrentAnswer()
  
  // Show the Submit Answer button and hide the Next button when an answer is selected
  document.getElementById('subbtn').style.display = 'inline-block'
  document.getElementById('nextbtn').style.display = 'none'
}

function newques () {
  // Save the answer for the current question
  saveCurrentAnswer()
  
  // Save current question index
  saveToLocalStorage('currentQuestionIndex', i + 1)

  if (i === count - 1) {
    document.getElementById('questiondiv').style.textAlign = 'center'

    // Display results
    displayResults()

    // Hide buttonContainer
    document.getElementById('buttonContainer').style.display = 'none'
    
    // Clear the current question index when quiz is completed
    saveToLocalStorage('currentQuestionIndex', null)
  } else {
    // Move to the next question
    i++
    loadQuestion(i)
    document.getElementById('result').innerHTML = ''
    document.getElementById('subbtn').style.display = 'inline-block'
    document.getElementById('nextbtn').style.display = 'none'

    // Update button visibility and styles
    updateButtonVisibility()
    updateButtonStyles()
  }
}

// Save the answer for the current question
function saveCurrentAnswer () {
  var currentQuestion = questions[i];

  // 🔥 DO NOTHING for LCM (already saved live)
  if (currentQuestion.type === "lcm-division") {
    return;
  }
  // 🔥 **NEW: Long Division (already saved live)**
  if (currentQuestion.type === "long-division") {
    // Image already captured in checkAnswer, just save to localStorage
    saveToLocalStorage('Ansgiven', Ansgiven);
    return;
  }

  // 🔥 **NEW: Tree (already saved live)**
  if (currentQuestion.type === "tree") {
    return;
  }

  if (currentQuestion.input && Array.isArray(currentQuestion.input)) {
    var inputs = document.querySelectorAll('.answer-input');
    var inputAnswers = [];
    var hasAnswer = false;

    inputs.forEach(function (input) {
      var value = input.value.trim();
      inputAnswers.push(value);
      if (value !== '') hasAnswer = true;
    });

    Ansgiven[i] = hasAnswer ? inputAnswers : null;
  } else {
    var selectedAnswer = document.querySelector('input[name="answer"]:checked');
    Ansgiven[i] = selectedAnswer ? parseInt(selectedAnswer.value) : null;
  }

  saveToLocalStorage('Ansgiven', Ansgiven);
}


// Add this helper function at the top of your file, after the existing helper functions
// Replace the existing formatFractionForDisplay function with this updated version
function formatFractionForDisplay(option) {
  if (option && option.fraction) {
    const { whole, numerator, denominator } = option.fraction;
    
    // Create HTML structure for visual fraction display
    let fractionHTML = '<span class="display-fraction">';
    
    if (whole !== undefined && whole !== '' && whole !== null) {
      // Mixed fraction: whole number + fraction
      fractionHTML += `
        <span class="whole-part">${whole}</span>
        <span class="fraction-part">
          <span class="numerator">${numerator}</span>
         
          <span class="denominator">${denominator}</span>
        </span>
      `;
    } else {
      // Simple fraction only
      fractionHTML += `
        <span class="fraction-part">
          <span class="numerator">${numerator}</span>

          <span class="denominator">${denominator}</span>
        </span>
      `;
    }
    
    fractionHTML += '</span>';
    return fractionHTML;
  }
  return option.text || option;
}

// Also update the displayResults function to properly handle HTML content
// Replace the section where you build the pageDiv content with this:

function colorizeLCMValue(given, correct) {
  if (!given) return '<span style="color:red">—</span>';

  return normalizeNumber(given) === normalizeNumber(correct)
    ? `<span>${given}</span>`
    : `<span style="color:red">${given}</span>`;
}

function splitLCMAndPrimeAnswers(answers, primeidx = []) {
  const steps = [];
  const prime = [];

  answers.forEach((val, idx) => {
    if (primeidx.includes(idx)) {
      prime.push(val);
    } else {
      steps.push(val);
    }
  });

  return { steps, prime };
}

function compareUnorderedArrays(a = [], b = []) {
  if (a.length !== b.length) return false;

  const sa = a.map(normalizeNumber).sort();
  const sb = b.map(normalizeNumber).sort();

  return sa.every((v, i) => v === sb[i]);
}

// ============================================
// VALIDATE TREE ANSWERS WITH SIBLING SUPPORT
// ============================================

function validateTreeAnswers(question, givenData) {
  const treeStructure = question.tree || (question.trees && question.trees[0]?.tree);
  if (!treeStructure) return false;

  let inputIndex = 0;

  // ── Step 1: assign given values onto every node ──
  function assignValues(node) {
    if (node.value === "" || node.value === "_" || node.value == null) {
      // input node → take from student's answers
      if (inputIndex >= givenData.inputs.length) {
        node._resolved = null;
      } else {
        const val = givenData.inputs[inputIndex].value;
        node._resolved = val === "" ? null : Number(val);
        inputIndex++;
      }
    } else {
      // fixed node → use JSON value
      node._resolved = Number(node.value);
    }

    // recurse into children
    if (node.children && node.children.length > 0) {
      node.children.forEach(child => assignValues(child));
    }
  }

  // ── Step 2: validate parent = left × right at every internal node ──
  function validateNode(node) {
    // leaf node → nothing to multiply, always valid structurally
    if (!node.children || node.children.length === 0) {
      return node._resolved !== null && !isNaN(node._resolved);
    }

    // validate children first
    for (let child of node.children) {
      if (!validateNode(child)) return false;
    }

    // check this node's value = product of its children
    const product = node.children.reduce((acc, child) => acc * child._resolved, 1);

    if (node._resolved === null || isNaN(node._resolved)) return false;

    return node._resolved === product;
  }

  assignValues(treeStructure);
  return validateNode(treeStructure);
}


function displayResults() {

  // ---------------- SCORE CALCULATION ----------------
  score = Ansgiven.reduce((total, given, index) => {

    // ============ DEBUG LOGGING ============
  console.log('=== DEBUGGING ANSWERS ===');
  console.log('Total questions:', questions.length);
  console.log('Ansgiven array:', Ansgiven);
  
  Ansgiven.forEach((ans, idx) => {
    console.log(`Q${idx + 1}:`, {
      type: questions[idx].type || 'mcq',
      given: ans,
      typeOf: typeof ans,
      isNull: ans === null,
      isUndefined: ans === undefined,
      isEmpty: ans === ""
    });
  });
  console.log('=========================');

    const q = questions[index];
    let isCorrect = false;
    

    if (q.type === "lcm-division") {

      if (!Array.isArray(given) || !Array.isArray(q.answer)) return total;

      // PRIME FACTORIZATION
      if (q["Prime factorization"]) {

        const { prime: correctPrime } =
          splitLCMAndPrimeAnswers(q.answer, q.primeidx || []);

        const { prime: givenPrime } =
          splitLCMAndPrimeAnswers(given, q.primeidx || []);

        isCorrect = compareUnorderedArrays(correctPrime, givenPrime);
      }
      // NORMAL LCM / STEPS
      else {
        isCorrect =
          given.length === q.answer.length &&
          q.answer.every((v, i) =>
            normalizeNumber(v) === normalizeNumber(given[i])
          );
      }
    }

    //bhanu added

    // LONG DIVISION SCORING
    // LONG DIVISION SCORING - FIXED
else if (q.type === "long-division") {
  // Handle both old array format and new object format
  let givenValues;
  
  if (given && typeof given === 'object' && given.type === 'long-division') {
    // New format with image
    givenValues = given.values || [];
  } else if (Array.isArray(given)) {
    // Old format (just array)
    givenValues = given;
  } else {
    // Not answered
    return total;
  }
  
  if (!Array.isArray(q.correctAnswers)) return total;
  
  let allMatch = true;
  const regularGiven = givenValues.filter(item => typeof item === 'string');
  const correctRegular = q.correctAnswers;
  
  if (regularGiven.length !== correctRegular.length) {
    allMatch = false;
  } else {
    regularGiven.forEach((val, idx) => {
      if (normalizeNumber(val) !== normalizeNumber(correctRegular[idx])) {
        allMatch = false;
      }
    });
  }
  
  if (q.hcf !== undefined) {
    const hcfData = givenValues.find(item => item && item.type === 'hcf');
    if (!hcfData || normalizeNumber(hcfData.value) !== normalizeNumber(q.hcf)) {
      allMatch = false;
    }
  }
  
  isCorrect = allMatch;
}
    
    // TREE SCORING
 // TREE SCORING - WITH SIBLING LEAF NODE VALIDATION
else if (q.type === "tree") {
  if (!given || given.type !== 'tree') return total;
  
  isCorrect = true;
  
  // Check all tree inputs
  if (given.inputs && Array.isArray(given.inputs)) {
    // Make sure at least one input is filled
    const hasSomeInput = given.inputs.some(inp => inp.value && inp.value.trim() !== '');
    
    if (!hasSomeInput) {
      isCorrect = false;
    } else {
      // ⭐ NEW: Validate tree with sibling leaf node support
      isCorrect = validateTreeAnswers(q, given);
    }
  } else {
    isCorrect = false;
  }
  
  // Check HCF if exists
  if (q.hcf !== undefined && q.hcf.answer !== undefined) {
    if (!given.hcf || normalizeNumber(given.hcf) !== normalizeNumber(q.hcf.answer)) {
      isCorrect = false;
    }
  }
}

    //bhanu ended

    // NORMAL INPUT
    // else if (q.input && Array.isArray(q.input)) {
    //   isCorrect = Array.isArray(given) &&
    //     q.answer.every((v, i) =>
    //       normalizeNumber(v) === normalizeNumber(given[i])
    //     );
    // }

     else if (q.input && Array.isArray(q.input)) {
      // Use the new function that handles unorderedIndices
      isCorrect = checkAnswerMatch(q.answer, given, q.unorderedIndices);
    }

    // MCQ

  // if not answered → always wrong
   
   else {

      // Only check if student actually selected something
      if (given !== null && given !== undefined && given !== "") {
        isCorrect = Number(given) === Number(q.answer);
      } else {
        isCorrect = false;
      }
    }
    return isCorrect ? total + 1 : total;

  }, 0);

  saveToLocalStorage(topicName + '_score', score);
  saveToLocalStorage(topicName + '_completed', 'true');

  // ---------------- RESULT PAGES ----------------
  // ✅ SMART PAGINATION - Image questions: 1 per page, Simple: 5 per page
  let questionContent = '';
  let currentPageQuestions = [];
  let pageNumber = 0;
  const MAX_SIMPLE_QUESTIONS = 5;
  const MAX_IMAGE_QUESTIONS = 1;
  
  for (let j = 0; j < questions.length; j++) {

      const q = questions[j];
      // ⭐ For LCM/arrays, use empty array. For MCQ, keep null/undefined
const given = Ansgiven[j] === null || Ansgiven[j] === undefined ? 
              (questions[j].type === "lcm-division" || Array.isArray(questions[j].input) ? [] : null) : 
              Ansgiven[j];
      const correct = q.answer || [];
      
      // ✅ Check if this question has images (needs more space)
      const hasImage = q.image || 
                       q.correctImage || 
                       q.type === "long-division" || 
                       q.type === "tree" ||
                       (given && given.image);
      
      // ✅ Decide if we need a new page
      let needNewPage = false;
      
      if (hasImage) {
        // Image question: start new page if current page has any content
        if (currentPageQuestions.length > 0) {
          needNewPage = true;
        }
      } else {
        // Simple question: start new page if we already have 5 questions
        if (currentPageQuestions.length >= MAX_SIMPLE_QUESTIONS) {
          needNewPage = true;
        }
      }
      
      // ✅ Create new page if needed
      if (needNewPage) {
        let pageDiv = `
          <div class="question-page" style="display:${pageNumber === 0 ? 'block' : 'none'}">
          <h2>Page ${pageNumber + 1}</h2>
        `;
        pageDiv += currentPageQuestions.join('');
        pageDiv += '</div>';
        questionContent += pageDiv;
        currentPageQuestions = [];
        pageNumber++;
      }

      let questionDisplay = Array.isArray(q.question)
        ? q.question.join('')
        : q.question;

      if (q.image) {
        questionDisplay += `<br><img src="${q.image}" style="max-width:300px;">`;
      }

      let ansContent = '';
      let givenContent = '';

      // ---------------- LCM / PRIME ----------------
      if (q.type === "lcm-division") {

        const { steps: cSteps, prime: cPrime } =
          splitLCMAndPrimeAnswers(correct, q.primeidx || []);

        const { steps: gSteps, prime: gPrime } =
          splitLCMAndPrimeAnswers(given, q.primeidx || []);

        const isCorrect =
          q["Prime factorization"]
            ? compareUnorderedArrays(cPrime, gPrime)
            : cSteps.length === gSteps.length &&
              cSteps.every((v, i) =>
                normalizeNumber(v) === normalizeNumber(gSteps[i])
              );

       // Remove final result from steps when HCF exists
const displayCorrectSteps = q.lcm !== undefined ? cSteps.slice(0, -1) : cSteps;
const displayGivenSteps = q.lcm !== undefined ? gSteps.slice(0, -1) : gSteps;

const correctLCM =
  cSteps.length ? cSteps[cSteps.length - 1] : '—';

const givenLCM =
  gSteps.length ? gSteps[gSteps.length - 1] : '—';

        ansContent = `
          <div>
            <strong>Steps:</strong> ${displayCorrectSteps.join(', ') || '—'}<br>
            ${
              q["Prime factorization"]
                ? `<strong>Prime Factorization:</strong> ${cPrime.join(' × ') || '—'}`
                : q.lcm !== undefined
                ? `<strong>HCF:</strong> ${correctLCM}`
                : ''
            }
          </div>
        `;

        givenContent = `
          <div style="color:${isCorrect ? 'inherit' : 'red'}">
            <strong>Steps:</strong> ${displayGivenSteps.join(', ') || '—'}<br>
            ${
              q["Prime factorization"]
                ? `<strong>Prime Factorization:</strong> ${gPrime.join(' × ') || '—'}`
                : q.lcm !== undefined
                ? `<strong>HCF:</strong> ${givenLCM}`
                : ''
            }
          </div>
        `;

      }

      //bhanu added

      // LONG DIVISION DISPLAY
      // LONG DIVISION DISPLAY
// LONG DIVISION DISPLAY
else if (q.type === "long-division") {
  // ⭐ Handle both old array format and new object format
  let savedData, givenArr, studentImage;
  
  if (given && typeof given === 'object' && given.type === 'long-division') {
    // New format with image
    savedData = given;
    givenArr = Array.isArray(savedData.values) ? savedData.values : [];
    studentImage = savedData.image;
  } else {
    // Old format (just array)
    givenArr = Array.isArray(given) ? given : [];
    studentImage = null;
  }
  
  const correctArr = q.correctAnswers || [];
  const regularGiven = givenArr.filter(item => typeof item === 'string');
  const hcfGiven = givenArr.find(item => item && item.type === 'hcf');
  
  let correctDisplay = correctArr.join(', ');
  if (q.hcf !== undefined) correctDisplay += `, HCF: ${q.hcf}`;
  
  let givenDisplay = regularGiven.join(', ');
  if (hcfGiven) givenDisplay += `, HCF: ${hcfGiven.value}`;
  if (givenDisplay === '') givenDisplay = 'Not Answered';
  
  let isCorrectAnswer = regularGiven.length === correctArr.length &&
    correctArr.every((v, idx) => normalizeNumber(v) === normalizeNumber(regularGiven[idx]));
  
  if (q.hcf !== undefined && hcfGiven) {
    isCorrectAnswer = isCorrectAnswer && normalizeNumber(hcfGiven.value) === normalizeNumber(q.hcf);
  }
  
  // ⭐ Build display content
  ansContent = `<div>${correctDisplay}</div>`;
  
  // Add correct answer image if exists
  if (q.correctImage) {
    ansContent += `
      <div style="margin-top:15px;">
        <strong style="display:block; margin-bottom:8px;">Correct Answer Image:</strong>
        <img src="${q.correctImage}" style="max-width:400px; border:3px solid green; border-radius:8px;">
      </div>
    `;
  }
  
  // Build given content
  givenContent = `<div style="color:${isCorrectAnswer ? 'inherit' : 'red'}">${givenDisplay}</div>`;
  
  // ⭐ Add student's answer image if exists
  if (studentImage) {
    givenContent += `
      <div style="margin-top:15px;">
        <strong style="display:block; margin-bottom:8px;">Your Answer Image:</strong>
        <img src="${studentImage}" style="max-width:400px; height:auto; border:3px solid ${isCorrectAnswer ? 'green' : 'red'}; display:block; border-radius:8px; box-shadow: 0 4px 8px rgba(0,0,0,0.2);">
      </div>
    `;
  } else {
    console.log('⚠️ No student image found for question', j + 1);
  }
}
      // TREE DISPLAY
      // TREE DISPLAY
else if (q.type === "tree") {
  if (!given || given.type !== 'tree') {
    ansContent = "Complete factor tree";
    givenContent = '<span style="color:red">Not Answered</span>';
  } else {
    let correctDisplay = "Factor tree completed";
    if (q.hcf !== undefined && q.hcf.answer !== undefined) {
      correctDisplay += `, HCF: ${q.hcf.answer}`;
    }
    
    const inputValues = given.inputs ? given.inputs.map(inp => inp.value).join(', ') : '';
    let givenDisplay = `Factors: ${inputValues}`;
    if (given.hcf) {
      givenDisplay += `, HCF: ${given.hcf}`;
    }

    // ✅ Use the same math-based check as scoring
    // Deep clone tree so _resolved mutation doesn't affect original
    const treeClone = JSON.parse(JSON.stringify(q));
    let isCorrectAnswer = validateTreeAnswers(treeClone, given);

    // Also check HCF if exists
    if (q.hcf !== undefined && q.hcf.answer !== undefined) {
      if (normalizeNumber(given.hcf) !== normalizeNumber(q.hcf.answer)) {
        isCorrectAnswer = false;
      }
    }
    // ⭐ Build display with images
    ansContent = `<div>${correctDisplay}</div>`;
    
    // Add correct answer image if exists
    if (q.correctImage) {
      ansContent += `
        <div style="margin-top:15px;">
          <strong style="display:block; margin-bottom:8px;">Correct Answer Image:</strong>
          <img src="${q.correctImage}" style="max-width:400px; border:3px solid green; border-radius:8px;">
        </div>
      `;
    }
    
    // Build given content
    givenContent = `<div style="color:${isCorrectAnswer ? 'inherit' : 'red'}">${givenDisplay}</div>`;
    
    // ⭐ Add student's answer image if exists
    if (given.image) {
      givenContent += `
        <div style="margin-top:15px;">
          <strong style="display:block; margin-bottom:8px;">Your Answer Image:</strong>
          <img src="${given.image}" style="max-width:400px; border:3px solid ${isCorrectAnswer ? 'green' : 'red'}; border-radius:8px; box-shadow: 0 4px 8px rgba(0,0,0,0.2);">
        </div>
      `;
    } else {
      console.log('⚠️ No student tree image found for question', j + 1);
    }
  }
}

      //bhanu ended

      // ---------------- MCQ ----------------
      // ---------------- MCQ ----------------
// ---------------- MCQ ----------------
else if (q.options) {
  const correctOpt = q.options[q.answer];
  ansContent = getOptionLabel(correctOpt);

  // ⭐ Strict check - only valid if it's a number
  if (given === null || given === undefined || given === "") {
    givenContent = '<span style="color:red">Not Answered</span>';
  } else {
    // Convert to number and validate
    const givenIndex = Number(given);
    
    if (isNaN(givenIndex) || givenIndex < 0 || givenIndex >= q.options.length) {
      givenContent = '<span style="color:red">Not Answered</span>';
    } else {
      const givenOpt = q.options[givenIndex];
      const isCorrect = givenIndex === q.answer;
      
      givenContent = `<span style="color:${isCorrect ? 'inherit' : 'red'}">
                        ${getOptionLabel(givenOpt)}
                      </span>`;
    }
  }
}

      // ---------------- INPUT ----------------
      else if (q.input && Array.isArray(q.input)) {
        ansContent = correct.join(', ');
        
        if (!Array.isArray(given) || given.length === 0) {
          givenContent = '<span style="color:red">Not Answered</span>';
        } else {
          // Check if answer is correct using the same logic
          const isCorrectAnswer = checkAnswerMatch(q.answer, given, q.unorderedIndices);
          givenContent = `<span style="color:${isCorrectAnswer ? 'inherit' : 'red'}">${given.join(', ')}</span>`;
        }
      }

      // ✅ Add this question to current page
      const questionHTML = `
        Q.${j + 1} ${questionDisplay}<br>
        <strong>Correct Answer:</strong> ${ansContent}<br>
        <strong>Answer Given:</strong> ${givenContent}<br><br>
      `;
      
      currentPageQuestions.push(questionHTML);
    }
    
    // ✅ Don't forget the last page!
    if (currentPageQuestions.length > 0) {
      let pageDiv = `
        <div class="question-page" style="display:${pageNumber === 0 ? 'block' : 'none'}">
        <h2>Page ${pageNumber + 1}</h2>
      `;
      pageDiv += currentPageQuestions.join('');
      pageDiv += '</div>';
      questionContent += pageDiv;
    }

  saveToLocalStorage(topicName + '_question_content', questionContent);

  confetti({ particleCount: 200, spread: 70, origin: { y: 0.6 } });
  new Audio('./assests/sounds/well-done.mp3').play();

  setTimeout(() => {
    window.location.href = './graph.html';
  }, 300);
}



function showPage (page) {
  var pages = document.querySelectorAll('.question-page')
  pages.forEach((p, index) => {
    p.style.display = index === page ? 'block' : 'none'
  })
}

async function checkAnswer() {
  submitSound.play();
  
  const currentQuestion = questions[i];
  
  // ⭐ Capture long-division image before saving
  if (currentQuestion.type === "long-division") {
    console.log('📸 Capturing long-division image...');
    const studentImage = await captureLongDivisionImage();
    console.log('✅ Image captured:', studentImage ? 'YES' : 'NO');
    
    if (Ansgiven[i]) {
      // Create proper structure if it doesn't exist
      if (typeof Ansgiven[i] === 'object' && Ansgiven[i].type === 'long-division') {
        Ansgiven[i].image = studentImage;
      } else {
        // Convert old format to new format
        const oldValues = Array.isArray(Ansgiven[i]) ? Ansgiven[i] : [];
        Ansgiven[i] = {
          type: 'long-division',
          values: oldValues,
          image: studentImage  
        };
      }
      console.log('💾 Saved answer data:', Ansgiven[i]);
    }
  }
  
  // ⭐ Capture tree image before saving
  if (currentQuestion.type === "tree") {
    console.log('📸 Capturing tree image...');
    const treeImage = await captureTreeImage();
    console.log('✅ Tree image captured:', treeImage ? 'YES' : 'NO');
    
    if (Ansgiven[i] && Ansgiven[i].type === 'tree') {
      Ansgiven[i].image = treeImage;
      console.log('💾 Saved tree data with image');
    }
  }
  
  saveCurrentAnswer();
  
  // Save current question index
  saveToLocalStorage('currentQuestionIndex', i);
  
  document.getElementById('subbtn').style.display = 'none';
  document.getElementById('nextbtn').style.display = 'inline-block';

  // Update button styles after submitting answer
  updateButtonStyles();
}

function abc (x) {
  // Save the current answer before changing questions
  saveCurrentAnswer()
  i = x - 1
  
  // Save current question index
  saveToLocalStorage('currentQuestionIndex', i)
  
  loadQuestion(i)
  const resultEl = document.getElementById('result');
if (resultEl) resultEl.innerHTML = '';

  document.getElementById('subbtn').style.display = 'inline-block'
  document.getElementById('nextbtn').style.display = 'none'

  // Update button styles and visibility
  updateButtonStyles()
}

function updateButtonVisibility () {
  var currentQuestion = questions[i]
  var hasAnswer = false

  if (currentQuestion.input && Array.isArray(currentQuestion.input)) {
    // Check if any input field has content
    var inputs = document.querySelectorAll('.answer-input')
    inputs.forEach(function (input) {
      if (input.value.trim() !== '') {
        hasAnswer = true
      }
    })
  } else {
    // Check for selected radio button
    var selectedAnswer = document.querySelector('input[name="answer"]:checked')
    hasAnswer = selectedAnswer !== null
  }

  if (hasAnswer) {
    document.getElementById('subbtn').style.display = 'inline-block'
    document.getElementById('nextbtn').style.display = 'none'
  } else {
    document.getElementById('subbtn').style.display = 'none'
    document.getElementById('nextbtn').style.display = 'none'
  }
}

function updateButtonStyles () {
  var buttonContainer = document.getElementById('buttonContainer')

  if (buttonContainer) {
    var buttons = buttonContainer.getElementsByTagName('button')

    // Remove all styling classes from buttons
    for (var j = 0; j < buttons.length; j++) {
      buttons[j].classList.remove(
        'answered-btn',
        'current-btn',
        'unanswered-btn'
      )
    }

    // Apply styles based on question status
    for (var j = 0; j < buttons.length; j++) {
      var hasValidAnswer = false
      var answer = Ansgiven[j]
      var question = questions[j]

      // ⭐ NEW CODE - Check answer based on question type
      if (question.type === "lcm-division") {
        // LCM: check if array has values
        hasValidAnswer = Array.isArray(answer) && answer.some(val => val && val.trim() !== '');
      } 
      else if (question.type === "long-division") {
        // Long division: check object structure
        if (answer && typeof answer === 'object' && answer.type === 'long-division') {
          const values = answer.values || [];
          hasValidAnswer = values.some(val => {
            if (typeof val === 'object' && val.type === 'hcf') {
              return val.value && val.value.trim() !== '';
            }
            return val && val.trim() !== '';
          });
        } else if (Array.isArray(answer)) {
          // Old format
          hasValidAnswer = answer.some(val => val && val.trim() !== '');
        }
      }
      else if (question.type === "tree") {
        // Tree: check object structure
        if (answer && typeof answer === 'object' && answer.type === 'tree') {
          hasValidAnswer = (answer.inputs && answer.inputs.length > 0 && 
                           answer.inputs.some(inp => inp.value && inp.value.trim() !== '')) ||
                           (answer.hcf && answer.hcf.trim() !== '');
        }
      }
      else if (question.input && Array.isArray(question.input)) {
        // Regular input questions
        hasValidAnswer = Array.isArray(answer) && answer.some(val => val && val.trim() !== '');
      } 
      else {
        // MCQ questions
        hasValidAnswer = answer !== null && answer !== undefined && answer !== '';
      }

      if (j === i) {
        // Current question - simple/default styling (no special class)
        // Just keep the default btnButton styling
      } else if (hasValidAnswer) {
        // Submitted questions - green
        buttons[j].classList.add('answered-btn')
      } else {
        // Not submitted questions - yellow
        buttons[j].classList.add('unanswered-btn')
      }
    }
  } else {
    console.error('Button container not found')
  }
}

function updateButtonText () {
  var nextButton = document.getElementById('nextbtn')
  if (i === count - 1) {
    nextButton.innerHTML = 'FINISH TEST'
    nextButton.onclick = function () {
      newques() // Calls newques which will hide buttonContainer
    }
  } else {
    nextButton.innerHTML = 'Next'
  }
}
