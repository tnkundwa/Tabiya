import Graph from "graphology";
import { SigmaContainer, useLoadGraph, useRegisterEvents, useSigma, useCamera, ControlsContainer, ZoomControl } from "@react-sigma/core";
import "@react-sigma/core/lib/style.css";
import { useEffect, useState } from "react";
import { circlepack } from "graphology-layout";
import occupationGroups from "./dataset/occupation_groups.json";
import occupations from "./dataset/occupations.json";
import Skills from "./dataset/skills.json";
import occupationSkills from "./dataset/occupation_to_skill_relations.json";
import { useSearchStore } from "./store";
import { MiniMap } from "@react-sigma/minimap";

// Hover toggle component
const ToggleSwitch = ({ enabled, onToggle }) => (
  <div className="cursor-pointer -mt-2" onClick={() => onToggle(!enabled)}>
    <div className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${enabled ? "bg-green-500" : "bg-gray-400"}`}>
      <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${enabled ? "translate-x-6" : "translate-x-0"}`}></div>
    </div>
    <p className="text-xs mt-1">{enabled ? "Highlight On" : "Highlight Off"}</p>
  </div>
);

export const GraphComponent = ({ onShowOccupation, onCloseOccupation, hoverEnabled }) => {
  const sigma = useSigma();
  const camera = useCamera();
  const loadGraph = useLoadGraph();
  const eventRegistry = useRegisterEvents();
  const { query, setQuery, groupsToView } = useSearchStore();

  const [hover, setHover] = useState(hoverEnabled);

  const darkColors = [
    [26, 35, 126],[0, 77, 64],[38, 50, 56],[74, 20, 140],[183, 28, 28],[109, 76, 65],[55, 71, 79],
    [136, 14, 79],[62, 39, 35],[13, 71, 161],[1, 87, 155],[51, 105, 30],[130, 119, 23],[198, 40, 40],[27, 94, 32]
  ];

  const handleResetView = () => {
    const liveGraph = sigma.getGraph();
    setHover(true); // Reset hover to true
    liveGraph.forEachEdge(edge => liveGraph.setEdgeAttribute(edge, 'hidden', true));
    liveGraph.forEachNode(val => {
      const color = val.includes('.') || val.includes('_')
        ? val[0] !== 'I' ? `rgba(0, 100, 0, ${val.length/10})` : `rgba(44, 33, 146,${val.length/10})`
        : val[0] !== 'I' ? `rgba(0, 100, 0, ${1 - val.length/10})` : `rgba(44, 33, 146,${1 - val.length/10})`;
      liveGraph.setNodeAttribute(val, 'color', color);
    });
  };

  // 1. Only load the graph when needed (not on hover change)
  useEffect(() => {
    const graph = new Graph();

    // Add occupation groups and occupation nodes
    for (let item of occupationGroups) {
      const originalColor = item.CODE[0] !== 'I'
        ? `rgba(${darkColors[+item.CODE[0]].join(',')}, ${1 - item.CODE.length/10})`
        : `rgba(${darkColors[+item.CODE[1]+7].join(',')})`;
      graph.addNode(item.CODE, {
        label: item.PREFERREDLABEL,
        code: item.CODE,
        id: item.ID,
        color: item.CODE[0] !== 'I' ? `rgba(0,100,0,${1-item.CODE.length/10})` : `rgba(44,33,146,${1-item.CODE.length/10})`,
        size: item.CODE[0] !== 'I' ? 20/item.CODE.length : 20/(item.CODE.length - 1),
        originalColor,
      });
    }
    for (let item of occupations) {
      graph.addNode(item.CODE, {
        label: item.PREFERREDLABEL,
        code: item.CODE,
        id: item.ID,
        color: item.CODE[0] !== 'I' ? `rgba(0,100,0,${item.CODE.length/10})` : `rgba(44,33,146,${item.CODE.length/10})`,
        size: item.CODE[0] !== 'I' ? 20/item.CODE.length : 20/(item.CODE.length - 1),
        originalColor: item.CODE[0] !== 'I' ? `rgba(${darkColors[+item.CODE[0]].join(',')}, ${item.CODE.length/10})` : `rgba(${darkColors[+item.CODE[1]+7].join(',')})`,
      });
    }

    // Add edges between nodes
    for (let item of occupationGroups) {
      if(item.CODE.length > 1){
        if(item.CODE[0] !== 'I'){
          graph.addEdge(item.CODE.slice(0, item.CODE.length-1), item.CODE, { color: `rgba(${darkColors[+item.CODE[0]].join(',')})` });
        } else if(item.CODE.length !== 2){
          graph.addEdge(item.CODE.slice(0, item.CODE.length-1), item.CODE, { color: `rgba(${darkColors[+item.CODE[1]+7].join(',')})` });
        }
      }
    }
    const occSeparator = '._';
    for (let item of occupations) {
      graph.addEdge(
        item.CODE.slice(0, occSeparator.includes(item.CODE.slice(-2)[0]) ? item.CODE.length-2 : item.CODE.length-1),
        item.CODE,
        { color: item.CODE[0] !== 'I' ? `rgba(${darkColors[+item.CODE[0]].join(',')})` : `rgba(${darkColors[+item.CODE[1]+7].join(',')})` }
      );
    }

    // Hide all edges initially
    graph.forEachEdge(edge => graph.setEdgeAttribute(edge, 'hidden', true));

    // Apply layout
    const positions = circlepack(graph);
    graph.forEachNode(node => {
      graph.setNodeAttribute(node, 'x', positions[node].x);
      graph.setNodeAttribute(node, 'y', positions[node].y);
    });

    // Only show nodes/edges for selected clusters
    if (groupsToView && groupsToView.length > 0) {
      graph.forEachNode(node => {
        let nodeGroup;
        if (node[0] === "I") {
          nodeGroup = node.slice(0, 2);
        } else {
          nodeGroup = node.slice(0, 1);
        }
        graph.setNodeAttribute(node, "hidden", !groupsToView.includes(nodeGroup));
      });
    }

    loadGraph(graph);
  }, [loadGraph, groupsToView]); // <-- hover removed from deps

  // 2. Register events, depends on hover
  useEffect(() => {
    // if(query) {
    //   const liveGraph = sigma.getGraph()
    //   camera. gotoNode (query, { duration: 10}) 
    //     liveGraph.setNodeAttribute(query, "color", "red")
    //     setTimeout (() => {
    //       camera.zoomIn({duration: 5})
    //     },900);
    //     setTimeout (() => {
    //       camera.zoomIn({duration: 5})
    //     },1000);
    //   }
    eventRegistry({
      clickNode: ({ node }) => {
        const liveGraph = sigma.getGraph();
        camera.gotoNode(node, { duration: 700 });
        setTimeout(() => camera.zoomIn({duration: 500}), 900);

        highlightNodeAndDescendants(liveGraph, node);

        if (hover) setHover(false);

        // Show occupation details
        if(node.includes('.') || node.includes('_')){
          const clickedOccupationId = liveGraph.getNodeAttribute(node, 'id');
          const clickedOccupationName = liveGraph.getNodeAttribute(node, 'label');
          const SKILLID = occupationSkills.filter(val => val.OCCUPATIONID === clickedOccupationId).map(val => [val.SKILLID, val.RELATIONTYPE]);
          const skillsRequired = Skills.filter(val => SKILLID.map(el => el[0]).includes(val.ID));
          const essentialSkills = skillsRequired.filter(val => SKILLID.some(([id, type]) => val.ID===id && type!=='optional')).map(val => val.PREFERREDLABEL);
          const optionalSkills = skillsRequired.filter(val => SKILLID.some(([id, type]) => val.ID===id && type==='optional')).map(val => val.PREFERREDLABEL);
          if(onShowOccupation){
            onShowOccupation(clickedOccupationName, clickedOccupationId, essentialSkills, optionalSkills);
          }
        }
      },
      enterNode: ({ node }) => {
        if(!hover) return;
        const liveGraph = sigma.getGraph();
        const originalColor = liveGraph.getNodeAttribute(node, 'originalColor');
        liveGraph.forEachNode(val => {
          val.startsWith(node)
            ? liveGraph.setNodeAttribute(val, 'color', originalColor)
            : liveGraph.setNodeAttribute(val, 'color', 'rgba(143,143,143,0.8)');
            for (let i = 1; i <= node.length; i++) {
              const parentCode = node[0] !== 'I' ? node.slice(0, i) : node.slice(0, i + 1);
              if ('._'.includes(parentCode.slice(-1))) continue;
              liveGraph.setNodeAttribute(parentCode, 'color', originalColor);
            }
        });
      },
      leaveNode: () => {
        if(!hover) return;
        handleResetView();
      }
    });
    if(query) {
      const liveGraph = sigma.getGraph()
      // camera. gotoNode (query, { duration: 10}) 
        // liveGraph.setNodeAttribute(query, "color", "red")
        // setTimeout (() => {
        //   camera.zoomIn({duration: 5})
        // },900);
        // setTimeout (() => {
        //   camera.zoomIn({duration: 5})
        // },1000);
      }

  }, [hover, eventRegistry, sigma, camera, setQuery]); // <-- hover is here

  useEffect(() => {
    if (query) {
      const liveGraph = sigma.getGraph();
      // Dim all nodes
      liveGraph.forEachNode(nod => {
        liveGraph.setNodeAttribute(nod, 'color', 'rgba(143,143,143,0.7)');
      });
      // Restore original color for the searched node (keep its color)
      const originalColor = liveGraph.getNodeAttribute(query, 'originalColor');
      liveGraph.setNodeAttribute(query, 'color', originalColor);

      // Hide all edges
      liveGraph.forEachEdge(edge => liveGraph.setEdgeAttribute(edge, 'hidden', true));

      // Disable hover after search
      setHover(false);
    }
  }, [query, sigma]);

  function highlightNodeAndDescendants(liveGraph, node) {
    // Hide all edges
    liveGraph.forEachEdge(edge => liveGraph.setEdgeAttribute(edge, 'hidden', true));
    // Find descendants
    const children = [...liveGraph.nodes()].filter(
      nod => nod.startsWith(node) && nod.length === node.length + (nod.includes('.') || nod.includes('_') ? 2 : 1)
    );
    const highlightedNodes = [node, ...children];
    // Highlight nodes
    highlightedNodes.forEach(nod =>
      liveGraph.setNodeAttribute(
        nod,
        'color',
        `rgba(${darkColors[nod[0] !== 'I' ? +nod[0] : +nod[1]+7].join(',')})`
      )
    );
    // Show edges between highlighted nodes
    liveGraph.forEachEdge((edge, attrs, source, target) => {
      if (highlightedNodes.includes(source) && highlightedNodes.includes(target)) {
        liveGraph.setEdgeAttribute(edge, 'hidden', false);
      }
    });
    // Dim other nodes
    liveGraph.forEachNode(nod => {
      if (!highlightedNodes.includes(nod)) {
        liveGraph.setNodeAttribute(nod, 'color', 'rgba(143,143,143,0.7)');
      }
    });
  }

  return (
    <>
      <button className="absolute top-5 left-5 py-2 px-5 shadow rounded-lg bg-[rgba(0,0,0,0.2)] cursor-pointer hover:bg-[rgba(0,0,0,0.3)]" onClick={handleResetView}>
        Reset
      </button>

      <div className="absolute top-20 left-5">
        <ToggleSwitch enabled={hover} onToggle={setHover} />
      </div>
    </>
  );
};

export const TabiaGraph = ({ onShowOccupation, onCloseOccupation, hoverEnabled }) => (
  <SigmaContainer
    settings={{ renderLabels: false, maxCameraRatio: 1.5, minCameraRatio: 0.1 }}
    style={{ backgroundColor: 'whitesmoke' }}
  >
    <GraphComponent onShowOccupation={onShowOccupation} onCloseOccupation={onCloseOccupation} hoverEnabled={hoverEnabled} />
    <ControlsContainer position="top-right">
      <MiniMap className="w-full" height="100px"/>
      <div className="flex justify-around my-1 px-2 border-black border-t-1">
        <ZoomControl/>
      </div>
    </ControlsContainer>
  </SigmaContainer>
);
