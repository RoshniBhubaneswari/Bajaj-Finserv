const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// validate edge
function isValidEdge(str) {
    const trimmed = str.trim();
    return /^[A-Z]->[A-Z]$/.test(trimmed) && trimmed[0] !== trimmed[3];
}

// build tree
function buildTree(node, edges, visited) {
    if (visited.has(node)) return { tree: {}, depth: 0 };

    visited.add(node);

    let children = {};
    let maxDepth = 1;

    if (edges[node]) {
        for (let child of edges[node]) {
            let result = buildTree(child, edges, new Set(visited));
            children[child] = result.tree;
            maxDepth = Math.max(maxDepth, 1 + result.depth);
        }
    }

    return { tree: children, depth: maxDepth };
}

app.post("/bfhl", (req, res) => {
    console.log("Body:", req.body);

    const data = req.body.data || [];

    let invalidEdges = [];
    let duplicateEdges = [];
    let seen = new Set();

    let edges = {};
    let childSet = new Set();

    // validation + duplicates
    for (let edge of data) {
        let e = edge.trim();

        if (!isValidEdge(e)) {
            invalidEdges.push(edge);
            continue;
        }

        if (seen.has(e)) {
            if (!duplicateEdges.includes(e)) duplicateEdges.push(e);
            continue;
        }

        seen.add(e);

        let [parent, child] = e.split("->");

        if (!edges[parent]) edges[parent] = [];
        edges[parent].push(child);

        childSet.add(child);
    }

    let nodes = new Set(Object.keys(edges));
    let rootNodes = [...nodes].filter(n => !childSet.has(n));

    let hierarchies = [];
    let totalTrees = 0;
    let totalCycles = 0;
    let maxDepth = 0;
    let largestRoot = "";

    for (let root of rootNodes) {
        let result = buildTree(root, edges, new Set());

        hierarchies.push({
            root: root,
            tree: { [root]: result.tree },
            depth: result.depth
        });

        totalTrees++;

        if (
            result.depth > maxDepth ||
            (result.depth === maxDepth && root < largestRoot)
        ) {
            maxDepth = result.depth;
            largestRoot = root;
        }
    }

    // cycle case
    if (rootNodes.length === 0 && Object.keys(edges).length > 0) {
        totalCycles = 1;
        hierarchies.push({
            root: Object.keys(edges).sort()[0],
            tree: {},
            has_cycle: true
        });
    }

    res.json({
        user_id: "roshnibhubaneswariswain_12092005",
        email_id: "rs6113@srmist.edu.in",
        college_roll_number: "RA2311003050157",
        hierarchies: hierarchies,
        invalid_entries: invalidEdges,
        duplicate_edges: duplicateEdges,
        summary: {
            total_trees: totalTrees,
            total_cycles: totalCycles,
            largest_tree_root: largestRoot
        }
    });
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});