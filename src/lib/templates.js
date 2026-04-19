export const ALGO_TEMPLATES = {
  bubble_sort: {
    name: 'Bubble Sort',
    category: 'Sorting',
    desc: 'Simple but inefficient O(n^2) sorting.',
    timeComplexity: 'O(n²)',
    spaceComplexity: 'O(1)',
    algoSteps: `Step 1: Start
Read array arr of size n

Step 2: Outer Loop
For i = 0 to n-1:

Step 3: Inner Loop
For j = 0 to n-i-1:
  If arr[j] > arr[j+1]:
    Swap arr[j] and arr[j+1]
    (Print array frame)

Step 4: End
Array is sorted.`,
    code: `#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nvoid bubbleSort(vector<int>& arr) {\n    int n = arr.size();\n    for (int i = 0; i < n - 1; i++) {\n        for (int j = 0; j < n - i - 1; j++) {\n            if (arr[j] > arr[j + 1]) {\n                swap(arr[j], arr[j + 1]);\n            }\n        }\n    }\n}\n\nint main() {\n    int n;\n    if (!(cin >> n)) return 0;\n    \n    vector<int> arr(n);\n    for (int i = 0; i < n; i++) {\n        cin >> arr[i];\n    }\n    \n    bubbleSort(arr);\n    \n    for (int i = 0; i < n; i++) {\n        cout << arr[i] << " ";\n    }\n    cout << endl;\n    \n    return 0;\n}`
  },
  merge_sort: {
    name: 'Merge Sort',
    category: 'Sorting',
    desc: 'Divide and conquer O(n log n) sorting.',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    algoSteps: `Step 1: Start
Read array arr of size n

Step 2: Recursively Divide
If left < right:
  mid = left + (right - left) / 2
  mergeSort(left, mid)
  mergeSort(mid + 1, right)

Step 3: Merge
Combine the two sorted halves into a temporary array.
Copy temporary array back to original array.
(Print array frame)

Step 4: End`,
    code: `#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nvoid merge(vector<int>& arr, int l, int m, int r) {\n    int n1 = m - l + 1;\n    int n2 = r - m;\n\n    vector<int> L(n1), R(n2);\n    for (int i = 0; i < n1; i++) L[i] = arr[l + i];\n    for (int j = 0; j < n2; j++) R[j] = arr[m + 1 + j];\n\n    int i = 0, j = 0, k = l;\n    while (i < n1 && j < n2) {\n        if (L[i] <= R[j]) {\n            arr[k] = L[i];\n            i++;\n        } else {\n            arr[k] = R[j];\n            j++;\n        }\n        k++;\n    }\n\n    while (i < n1) { arr[k] = L[i]; i++; k++; }\n    while (j < n2) { arr[k] = R[j]; j++; k++; }\n}\n\nvoid mergeSort(vector<int>& arr, int l, int r) {\n    if (l >= r) return;\n    int m = l + (r - l) / 2;\n    mergeSort(arr, l, m);\n    mergeSort(arr, m + 1, r);\n    merge(arr, l, m, r);\n}\n\nint main() {\n    int n;\n    if (!(cin >> n)) return 0;\n    \n    vector<int> arr(n);\n    for (int i = 0; i < n; i++) {\n        cin >> arr[i];\n    }\n    \n    mergeSort(arr, 0, n - 1);\n    \n    for (int i = 0; i < n; i++) {\n        cout << arr[i] << " ";\n    }\n    cout << endl;\n    return 0;\n}`
  },
  binary_search: {
    name: 'Binary Search',
    category: 'Searching',
    desc: 'O(log n) search on a sorted array.',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    algoSteps: `Step 1: Start
Initialize left = 0, right = n-1

Step 2: Loop until left <= right
mid = left + (right - left) / 2
If arr[mid] == target, return mid
If arr[mid] < target, left = mid + 1
Else right = mid - 1
(Print array frame with bounds)

Step 3: End
Return -1 if loop ends without finding target.`,
    code: `#include <iostream>\n#include <vector>\n#include <algorithm>\n\nusing namespace std;\n\nint binarySearch(const vector<int>& arr, int target) {\n    int l = 0, r = arr.size() - 1;\n    while (l <= r) {\n        int m = l + (r - l) / 2;\n        if (arr[m] == target) return m;\n        if (arr[m] < target) l = m + 1;\n        else r = m - 1;\n    }\n    return -1;\n}\n\nint main() {\n    int n, target;\n    if (!(cin >> n >> target)) return 0;\n    \n    vector<int> arr(n);\n    for (int i = 0; i < n; i++) cin >> arr[i];\n    \n    sort(arr.begin(), arr.end());\n    \n    int result = binarySearch(arr, target);\n    if (result != -1) cout << "Element found at index " << result << endl;\n    else cout << "Element not found" << endl;\n    \n    return 0;\n}`
  },
  dijkstra: {
    name: "Dijkstra's Algorithm",
    category: 'Graph',
    desc: 'Shortest path from single source.',
    timeComplexity: 'O(V²)',
    spaceComplexity: 'O(V)',
    algoSteps: `Step 1: Start
Initialize distances to all nodes as Infinity, except source node as 0.

Step 2: Iterate V-1 times
Pick the unvisited node u with the minimum distance.
Mark u as visited.

Step 3: Relax Edges
For each unvisited neighbor v of u:
  If dist[u] + weight(u,v) < dist[v]:
    dist[v] = dist[u] + weight(u,v)

Step 4: End
Distances array contains shortest paths.`,
    code: `#include <iostream>\n#include <vector>\n#include <climits>\n\nusing namespace std;\n\nint minDistance(const vector<int>& dist, const vector<bool>& sptSet, int V) {\n    int min = INT_MAX, min_index;\n    for (int v = 0; v < V; v++)\n        if (sptSet[v] == false && dist[v] <= min)\n            min = dist[v], min_index = v;\n    return min_index;\n}\n\nvoid dijkstra(const vector<vector<int>>& graph, int src, int V) {\n    vector<int> dist(V, INT_MAX);\n    vector<bool> sptSet(V, false);\n\n    dist[src] = 0;\n\n    for (int count = 0; count < V - 1; count++) {\n        int u = minDistance(dist, sptSet, V);\n        sptSet[u] = true;\n\n        for (int v = 0; v < V; v++)\n            if (!sptSet[v] && graph[u][v] && dist[u] != INT_MAX\n                && dist[u] + graph[u][v] < dist[v])\n                dist[v] = dist[u] + graph[u][v];\n    }\n\n    cout << "Vertex \\t Distance from Source\\n";\n    for (int i = 0; i < V; i++)\n        cout << i << " \\t\\t " << dist[i] << "\\n";\n}\n\nint main() {\n    int V = 9;\n    vector<vector<int>> graph = {\n        { 0, 4, 0, 0, 0, 0, 0, 8, 0 },\n        { 4, 0, 8, 0, 0, 0, 0, 11, 0 },\n        { 0, 8, 0, 7, 0, 4, 0, 0, 2 },\n        { 0, 0, 7, 0, 9, 14, 0, 0, 0 },\n        { 0, 0, 0, 9, 0, 10, 0, 0, 0 },\n        { 0, 0, 4, 14, 10, 0, 2, 0, 0 },\n        { 0, 0, 0, 0, 0, 2, 0, 1, 6 },\n        { 8, 11, 0, 0, 0, 0, 1, 0, 7 },\n        { 0, 0, 2, 0, 0, 0, 6, 7, 0 }\n    };\n    \n    dijkstra(graph, 0, V);\n    return 0;\n}`
  }
};
