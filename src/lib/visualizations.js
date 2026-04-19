// generate array steps for Bubble Sort
export function generateBubbleSortSteps(initialArray) {
  let steps = [];
  let arr = [...initialArray];
  let n = arr.length;
  steps.push({ array: [...arr], active: [], sorted: [] });

  let sortedIndices = [];
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      steps.push({ array: [...arr], active: [j, j + 1], sorted: [...sortedIndices] });
      if (arr[j] > arr[j + 1]) {
        let temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;
        steps.push({ array: [...arr], active: [j, j + 1], sorted: [...sortedIndices] });
      }
    }
    sortedIndices.push(n - i - 1);
  }
  sortedIndices.push(0);
  steps.push({ array: [...arr], active: [], sorted: [...sortedIndices] });
  return steps;
}

// generate steps for Merge Sort
export function generateMergeSortSteps(initialArray) {
  let steps = [];
  let arr = [...initialArray];
  
  function merge(l, m, r) {
    let left = arr.slice(l, m + 1);
    let right = arr.slice(m + 1, r + 1);
    let i = 0, j = 0, k = l;
    
    while(i < left.length && j < right.length) {
      steps.push({ array: [...arr], active: [k], comparing: [l+i, m+1+j] });
      if (left[i] <= right[j]) {
        arr[k] = left[i];
        i++;
      } else {
        arr[k] = right[j];
        j++;
      }
      steps.push({ array: [...arr], active: [k], comparing: [] });
      k++;
    }
    while(i < left.length) {
      steps.push({ array: [...arr], active: [k], comparing: [l+i] });
      arr[k] = left[i];
      steps.push({ array: [...arr], active: [k], comparing: [] });
      i++; k++;
    }
    while(j < right.length) {
      steps.push({ array: [...arr], active: [k], comparing: [m+1+j] });
      arr[k] = right[j];
      steps.push({ array: [...arr], active: [k], comparing: [] });
      j++; k++;
    }
  }

  function mergeSort(l, r) {
    if (l >= r) return;
    let m = Math.floor(l + (r - l) / 2);
    mergeSort(l, m);
    mergeSort(m + 1, r);
    merge(l, m, r);
  }

  steps.push({ array: [...arr], active: [], comparing: [] });
  mergeSort(0, arr.length - 1);
  steps.push({ array: [...arr], active: [], comparing: [] });
  return steps;
}

// generate steps for Binary Search
export function generateBinarySearchSteps(arr, target) {
  let steps = [];
  let l = 0, r = arr.length - 1;
  steps.push({ array: [...arr], l, r, m: null, found: null });

  while (l <= r) {
    let m = Math.floor((l + r) / 2);
    steps.push({ array: [...arr], l, r, m, found: null });

    if (arr[m] === target) {
      steps.push({ array: [...arr], l, r, m, found: m });
      return steps;
    }
    if (arr[m] < target) {
        l = m + 1;
    } else {
        r = m - 1;
    }
    steps.push({ array: [...arr], l, r, m, found: null });
  }
  steps.push({ array: [...arr], l: -1, r: -1, m: null, found: -1 });
  return steps;
}

// simple dijkstra steps
export function generateDijkstraSteps() {
  // Hardcoded map representation for simplicity
  let steps = [];
  const nodes = [0, 1, 2, 3, 4];
  const edges = [[0,1], [1,2], [0,3], [3,4], [4,2]];
  
  steps.push({ nodes, edges, activeNode: 0, visited: [], dist: [0, 99, 99, 99, 99] });
  steps.push({ nodes, edges, activeNode: 1, visited: [0], dist: [0, 4, 99, 8, 99] });
  steps.push({ nodes, edges, activeNode: 2, visited: [0, 1], dist: [0, 4, 12, 8, 99] });
  steps.push({ nodes, edges, activeNode: 3, visited: [0, 1, 3], dist: [0, 4, 12, 8, 17] });
  steps.push({ nodes, edges, activeNode: 4, visited: [0, 1, 3, 4], dist: [0, 4, 12, 8, 17] });
  steps.push({ nodes, edges, activeNode: -1, visited: [0, 1, 2, 3, 4], dist: [0, 4, 12, 8, 17] });

  return steps;
}
