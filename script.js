// ========================================
// GLOBAL STATE MANAGEMENT
// ========================================

const state = {
    safety: {
        numProcesses: 5,
        numResources: 3,
        available: [],
        allocation: [],
        maximum: [],
        need: [],
    },
    request: {
        numProcesses: 5,
        numResources: 3,
        available: [],
        allocation: [],
        maximum: [],
        need: [],
    }
};

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    initializeSafetyAlgorithm();
    initializeRequestAlgorithm();
});

function initializeSafetyAlgorithm() {
    const { numProcesses, numResources } = state.safety;
    state.safety.available = Array(numResources).fill(5);
    state.safety.allocation = Array(numProcesses).fill().map(() => Array(numResources).fill(0));
    state.safety.maximum = Array(numProcesses).fill().map(() => Array(numResources).fill(10));
    state.safety.need = calculateNeed(state.safety);
    renderSafetyUI();
}

function initializeRequestAlgorithm() {
    const { numProcesses, numResources } = state.request;
    state.request.available = Array(numResources).fill(5);
    state.request.allocation = Array(numProcesses).fill().map(() => Array(numResources).fill(0));
    state.request.maximum = Array(numProcesses).fill().map(() => Array(numResources).fill(10));
    state.request.need = calculateNeed(state.request);
    renderRequestUI();
}

// ========================================
// TAB SWITCHING
// ========================================

function switchTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.getElementById(tabName).classList.add('active');
}

// ========================================
// SAFETY ALGORITHM CONTROLS
// ========================================

function increaseProcess() {
    if (state.safety.numProcesses < 10) {
        state.safety.numProcesses++;
        state.safety.allocation.push(Array(state.safety.numResources).fill(0));
        state.safety.maximum.push(Array(state.safety.numResources).fill(10));
        state.safety.need = calculateNeed(state.safety);
        renderSafetyUI();
    }
}

function decreaseProcess() {
    if (state.safety.numProcesses > 1) {
        state.safety.numProcesses--;
        state.safety.allocation.pop();
        state.safety.maximum.pop();
        state.safety.need = calculateNeed(state.safety);
        renderSafetyUI();
    }
}

function increaseResources() {
    if (state.safety.numResources < 5) {
        state.safety.numResources++;
        state.safety.available.push(5);
        state.safety.allocation = state.safety.allocation.map(row => [...row, 0]);
        state.safety.maximum = state.safety.maximum.map(row => [...row, 10]);
        state.safety.need = calculateNeed(state.safety);
        renderSafetyUI();
    }
}

function decreaseResources() {
    if (state.safety.numResources > 1) {
        state.safety.numResources--;
        state.safety.available.pop();
        state.safety.allocation = state.safety.allocation.map(row => row.slice(0, -1));
        state.safety.maximum = state.safety.maximum.map(row => row.slice(0, -1));
        state.safety.need = calculateNeed(state.safety);
        renderSafetyUI();
    }
}

function setRandomData() {
    state.safety.available = state.safety.available.map(() => Math.floor(Math.random() * 8) + 2);
    state.safety.allocation = state.safety.allocation.map(row =>
        row.map(() => Math.floor(Math.random() * 5))
    );
    state.safety.maximum = state.safety.maximum.map(row =>
        row.map((_, i) => Math.floor(Math.random() * 8) + state.safety.allocation[state.safety.allocation.indexOf(row)][i])
    );
    state.safety.need = calculateNeed(state.safety);
    renderSafetyUI();
    document.getElementById('safetyResults').classList.add('hidden');
}

function clearSafetyData() {
    initializeSafetyAlgorithm();
    document.getElementById('safetyResults').classList.add('hidden');
}

function renderSafetyUI() {
    document.getElementById('safetyProcesses').value = state.safety.numProcesses;
    document.getElementById('safetyResources').value = state.safety.numResources;
    renderAvailableResources('safetyResources', 'availableResources', state.safety);
    renderMatrix('allocationMatrix', state.safety, 'allocation', 'Allocation');
    renderMatrix('maximumMatrix', state.safety, 'maximum', 'Maximum');
}

// ========================================
// REQUEST ALGORITHM CONTROLS
// ========================================

function increaseProcessRequest() {
    if (state.request.numProcesses < 10) {
        state.request.numProcesses++;
        state.request.allocation.push(Array(state.request.numResources).fill(0));
        state.request.maximum.push(Array(state.request.numResources).fill(10));
        state.request.need = calculateNeed(state.request);
        updateProcessSelect();
        renderRequestUI();
    }
}

function decreaseProcessRequest() {
    if (state.request.numProcesses > 1) {
        state.request.numProcesses--;
        state.request.allocation.pop();
        state.request.maximum.pop();
        state.request.need = calculateNeed(state.request);
        updateProcessSelect();
        renderRequestUI();
    }
}

function increaseResourcesRequest() {
    if (state.request.numResources < 5) {
        state.request.numResources++;
        state.request.available.push(5);
        state.request.allocation = state.request.allocation.map(row => [...row, 0]);
        state.request.maximum = state.request.maximum.map(row => [...row, 10]);
        state.request.need = calculateNeed(state.request);
        renderResourceInputs();
        renderRequestUI();
    }
}

function decreaseResourcesRequest() {
    if (state.request.numResources > 1) {
        state.request.numResources--;
        state.request.available.pop();
        state.request.allocation = state.request.allocation.map(row => row.slice(0, -1));
        state.request.maximum = state.request.maximum.map(row => row.slice(0, -1));
        state.request.need = calculateNeed(state.request);
        renderResourceInputs();
        renderRequestUI();
    }
}

function setRandomDataRequest() {
    state.request.available = state.request.available.map(() => Math.floor(Math.random() * 8) + 2);
    state.request.allocation = state.request.allocation.map(row =>
        row.map(() => Math.floor(Math.random() * 5))
    );
    state.request.maximum = state.request.maximum.map(row =>
        row.map((_, i) => Math.floor(Math.random() * 8) + state.request.allocation[state.request.allocation.indexOf(row)][i])
    );
    state.request.need = calculateNeed(state.request);
    renderRequestUI();
    renderResourceInputs();
    document.getElementById('requestResults').classList.add('hidden');
}

function clearRequestData() {
    initializeRequestAlgorithm();
    renderResourceInputs();
    document.getElementById('requestResults').classList.add('hidden');
}

function updateProcessSelect() {
    const select = document.getElementById('requestProcessId');
    const currentValue = select.value;
    select.innerHTML = '';
    for (let i = 0; i < state.request.numProcesses; i++) {
        const option = document.createElement('option');
        option.value = i;
        option.textContent = `P${i}`;
        select.appendChild(option);
    }
    select.value = Math.min(parseInt(currentValue), state.request.numProcesses - 1);
    renderResourceInputs();
}

function renderResourceInputs() {
    const container = document.getElementById('requestResourceInputs');
    const processId = parseInt(document.getElementById('requestProcessId').value);
    container.innerHTML = '';

    for (let j = 0; j < state.request.numResources; j++) {
        const div = document.createElement('div');
        div.className = 'resource-input-item';
        div.innerHTML = `
            <label for="reqResource${j}">R${j}:</label>
            <input type="number" id="reqResource${j}" class="resource-input" 
                   min="0" max="${state.request.need[processId][j]}" value="0">
        `;
        container.appendChild(div);
    }
}

function renderRequestUI() {
    document.getElementById('requestProcesses').value = state.request.numProcesses;
    document.getElementById('requestResourceCount').value = state.request.numResources;
    updateProcessSelect();
    renderAvailableResources('requestResourceCount', 'requestAvailableResources', state.request);
    renderMatrix('requestAllocationMatrix', state.request, 'allocation', 'Allocation');
    renderMatrix('requestMaximumMatrix', state.request, 'maximum', 'Maximum');
}

// ========================================
// UI RENDERING HELPERS
// ========================================

function renderAvailableResources(inputId, containerId, dataState) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';

    dataState.available.forEach((value, index) => {
        const div = document.createElement('div');
        div.className = 'resource-item';
        div.innerHTML = `
            <div class="resource-label">R${index}</div>
            <input type="number" value="${value}" min="0" max="20" 
                   onchange="updateAvailable('${containerId}', ${index}, this.value, '${inputId}')">
        `;
        container.appendChild(div);
    });
}

function updateAvailable(containerId, index, value, inputId) {
    const dataState = containerId.includes('safety') ? state.safety : state.request;
    dataState.available[index] = parseInt(value) || 0;
    dataState.need = calculateNeed(dataState);
}

function renderMatrix(containerId, dataState, type, label) {
    const container = document.getElementById(containerId);
    const matrix = dataState[type];
    let html = '<table><thead><tr><th>Process</th>';

    for (let j = 0; j < dataState.numResources; j++) {
        html += `<th>R${j}</th>`;
    }
    html += '</tr></thead><tbody>';

    for (let i = 0; i < dataState.numProcesses; i++) {
        html += `<tr><td>P${i}</td>`;
        for (let j = 0; j < dataState.numResources; j++) {
            const containsAllocation = containerId.includes('allocation');
            const containsSafety = containerId.includes('safety');
            const id = `${containsSafety ? 'safety' : 'request'}_${type}${i}${j}`;
            html += `<td><input type="number" id="${id}" value="${matrix[i][j]}" min="0" max="20"
                        onchange="updateMatrix('${containerId}', ${i}, ${j}, this.value, '${type}')"></td>`;
        }
        html += '</tr>';
    }

    html += '</tbody></table>';
    container.innerHTML = html;
}

function updateMatrix(containerId, i, j, value, type) {
    const dataState = containerId.includes('safety') ? state.safety : state.request;
    dataState[type][i][j] = parseInt(value) || 0;
    dataState.need = calculateNeed(dataState);
}

// ========================================
// BANKER'S ALGORITHM - SAFETY ALGORITHM
// ========================================

function runSafetyAlgorithm() {
    const { available, allocation, maximum, numProcesses, numResources } = state.safety;
    
    // Create working copies
    const work = [...available];
    const finish = Array(numProcesses).fill(false);
    const safeSequence = [];

    // Calculate need
    const need = calculateNeed(state.safety);

    // Banker's Algorithm
    let completed = 0;
    while (completed < numProcesses) {
        let found = false;

        for (let i = 0; i < numProcesses; i++) {
            if (finish[i]) continue;

            // Check if need <= work
            let canAllocate = true;
            for (let j = 0; j < numResources; j++) {
                if (need[i][j] > work[j]) {
                    canAllocate = false;
                    break;
                }
            }

            if (canAllocate) {
                // Allocate resources
                for (let j = 0; j < numResources; j++) {
                    work[j] += allocation[i][j];
                }
                safeSequence.push(`P${i}`);
                finish[i] = true;
                completed++;
                found = true;
                break;
            }
        }

        if (!found) break;
    }

    // Display results
    displaySafetyResults(completed === numProcesses, safeSequence);
}

function displaySafetyResults(isSafe, sequence) {
    const resultsDiv = document.getElementById('safetyResults');
    const statusDiv = document.getElementById('safetyStatus');
    const sequenceDiv = document.getElementById('safetySequence');

    if (isSafe) {
        statusDiv.innerHTML = `<div class="status safe">✓ System is in a SAFE state</div>`;
        sequenceDiv.innerHTML = `<div class="sequence-label">Safe Sequence:</div><div class="sequence-value">${sequence.join(' → ')}</div>`;
    } else {
        statusDiv.innerHTML = `<div class="status unsafe">✗ System is in an UNSAFE state</div>`;
        sequenceDiv.innerHTML = `<div class="sequence-label">Unable to find a safe sequence</div>`;
    }

    resultsDiv.classList.remove('hidden');
}

// ========================================
// BANKER'S ALGORITHM - RESOURCE REQUEST
// ========================================

function runResourceRequest() {
    const processId = parseInt(document.getElementById('requestProcessId').value);
    const request = [];

    for (let j = 0; j < state.request.numResources; j++) {
        request[j] = parseInt(document.getElementById(`reqResource${j}`).value) || 0;
    }

    // Step 1: Check if request <= need
    for (let j = 0; j < state.request.numResources; j++) {
        if (request[j] > state.request.need[processId][j]) {
            displayRequestResults(false, null, `Process P${processId} requested more than its need`);
            return;
        }
    }

    // Step 2: Check if request <= available
    for (let j = 0; j < state.request.numResources; j++) {
        if (request[j] > state.request.available[j]) {
            displayRequestResults(false, null, `Requested resources exceed available resources`);
            return;
        }
    }

    // Step 3: Simulate allocation
    const tempState = JSON.parse(JSON.stringify(state.request));
    for (let j = 0; j < state.request.numResources; j++) {
        tempState.available[j] -= request[j];
        tempState.allocation[processId][j] += request[j];
        tempState.need[processId][j] -= request[j];
    }

    // Step 4: Run safety algorithm on simulated state
    const { available, allocation, maximum, numProcesses, numResources } = tempState;
    
    const work = [...available];
    const finish = Array(numProcesses).fill(false);
    const safeSequence = [];
    const need = calculateNeed(tempState);

    let completed = 0;
    while (completed < numProcesses) {
        let found = false;

        for (let i = 0; i < numProcesses; i++) {
            if (finish[i]) continue;

            let canAllocate = true;
            for (let j = 0; j < numResources; j++) {
                if (need[i][j] > work[j]) {
                    canAllocate = false;
                    break;
                }
            }

            if (canAllocate) {
                for (let j = 0; j < numResources; j++) {
                    work[j] += allocation[i][j];
                }
                safeSequence.push(`P${i}`);
                finish[i] = true;
                completed++;
                found = true;
                break;
            }
        }

        if (!found) break;
    }

    // Step 5: If safe, grant the request
    if (completed === numProcesses) {
        state.request.available = tempState.available;
        state.request.allocation = tempState.allocation;
        state.request.need = tempState.need;
        renderRequestUI();
        displayRequestResults(true, safeSequence, `Request from P${processId} GRANTED`);
    } else {
        displayRequestResults(false, null, `Request from P${processId} DENIED - would lead to unsafe state`);
    }
}

function displayRequestResults(granted, sequence, message) {
    const resultsDiv = document.getElementById('requestResults');
    const statusDiv = document.getElementById('requestStatus');
    const sequenceDiv = document.getElementById('requestSequence');

    if (granted) {
        statusDiv.innerHTML = `<div class="status success">✓ ${message}</div>`;
        sequenceDiv.innerHTML = `<div class="sequence-label">Safe Sequence After Allocation:</div><div class="sequence-value">${sequence.join(' → ')}</div>`;
    } else {
        statusDiv.innerHTML = `<div class="status denied">✗ ${message}</div>`;
        sequenceDiv.innerHTML = '';
    }

    resultsDiv.classList.remove('hidden');
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

function calculateNeed(dataState) {
    const need = [];
    for (let i = 0; i < dataState.numProcesses; i++) {
        need[i] = [];
        for (let j = 0; j < dataState.numResources; j++) {
            need[i][j] = dataState.maximum[i][j] - dataState.allocation[i][j];
        }
    }
    return need;
}
