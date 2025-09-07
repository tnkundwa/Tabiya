import Graph from "graphology";
import { SigmaContainer, useLoadGraph, useRegisterEvents, useSigma, useCamera, ControlsContainer } from "@react-sigma/core";
import "@react-sigma/core/lib/style.css";
import { useEffect } from "react";
import { circlepack, circular, random } from "graphology-layout";
// import forceAtlas2 from "graphology-layout-forceatlas2"
// import noverlap from "graphology-layout-noverlap";
// import { LayoutForceAtlas2Control } from "@react-sigma/layout-forceatlas2";
import occupationGroups from "./dataset/occupation_groups.json"
import occupations from "./dataset/occupations.json"
import Skills from "./dataset/skills.json"
import skillToSkill from "./dataset/skill_to_skill_relations.json"
import occupationSkills from "./dataset/occupation_to_skill_relations.json"
import { useSearchStore } from "./store.jsx";
import { MiniMap } from "@react-sigma/minimap";
// import CompassMini from "./compassMini.jsx";



export const GraphComponent = ({ onShowOccupation, onCloseOccupation }) => {
  const sigma = useSigma()
  const sigmaCam = sigma.getCamera()
  const camera = useCamera()
  const loadGraph = useLoadGraph();
  const eventRegistry = useRegisterEvents()
  const {query, groupsToView} = useSearchStore();
  const darkColors = [
    [26, 35, 126], [0, 77, 64], [38, 50, 56], [74, 20, 140], [183, 28, 28], [109, 76, 65], [55, 71, 79],
    [136, 14, 79], [62, 39, 35], [13, 71, 161], [1, 87, 155], [51, 105, 30], [130, 119, 23], [198, 40, 40][27, 94, 32]
  ];
  useEffect(() => {
    const graph = new Graph();
    const occupationIds = [...new Set(occupationSkills.map(val => val.OCCUPATIONID))]
    const numberOfSkills = occupationIds.map(val => occupationSkills.filter(item => item.OCCUPATIONID === val).length)
    // console.log(Math.max(...numberOfSkills));
    for(let item of occupationGroups){
        const originalColor = item.CODE[0] !== 'I' ? `rgba(${darkColors[+item.CODE[0]].join(',')}, ${1 - item.CODE.length/10})` : `rgba(${darkColors[+item.CODE[1]+7].join(',')})`
        graph.addNode(item.CODE, {
          label: item.PREFERREDLABEL,
          code: item.CODE, id: item.ID,
          // color: item.CODE[0] !== 'I' ? `rgba(0, 100, 0, ${1 - item.CODE.length/10})` : `rgba(44, 33, 146,${1 - item.CODE.length/10})`,
          color: originalColor,
          size: item.CODE[0] !== 'I' ? 15/item.CODE.length : 15/(item.CODE.length - 1),
          originalColor,
        })
    }
    for(let item of occupations){
        graph.addNode(item.CODE, {
          label: item.PREFERREDLABEL,
          code: item.CODE, id: item.ID,
          // color: item.CODE[0] !== 'I' ? `rgba(0, 100, 0, ${item.CODE.length/10})` : `rgba(44, 33, 146,${item.CODE.length/10})`,
          // size: numberOfSkills[occupationIds.findIndex(val => val === item.ID)] * 8/340 + 2,
          size: item.CODE[0] !== 'I' ? 15 / item.CODE.length : 15/(item.CODE.length - 1),
          color: item.CODE[0] !== 'I' ? `rgba(${darkColors[+item.CODE[0]].join(',')}, ${item.CODE.length/10})` : `rgba(${darkColors[+item.CODE[1]+7].join(',')})`
        })
    }
    for(let item of occupationGroups){
        if(item.CODE.length === 1){
            // graph.setNodeAttribute(item.CODE, "color", "orange")
            // graph.addEdge('Occupations', item.CODE)
        } else{
            if(item.CODE[0] !== 'I' ){
                graph.addEdge(item.CODE.slice(0, item.CODE.length-1), item.CODE, {color: `rgba(${darkColors[+item.CODE[0]].join(',')})`})
            }else{
                if(item.CODE.length !== 2){
                  graph.addEdge(item.CODE.slice(0, item.CODE.length-1), item.CODE, {color: `rgba(${darkColors[+item.CODE[1] + 7].join(',')})`})
                }
            }
        }
    }
    const occSeparator = '._'
    for(let item of occupations){
      const occSeparator = '._'
      graph.addEdge(item.CODE.slice(0, occSeparator.includes(item.CODE.slice(-2)[0]) ? item.CODE.length-2 : item.CODE.length-1), item.CODE, {color: item.CODE[0] !== 'I' ? `rgba(${darkColors[+item.CODE[0]].join(',')})` : `rgba(${darkColors[+item.CODE[1] + 7].join(',')})`})
    }
    graph.forEachEdge((edge) => graph.setEdgeAttribute(edge, 'hidden', true))
  if(query){
    // console.log(query);
    
    camera.gotoNode(query, { duration: 1000 });
        graph.setNodeAttribute(query, "color", "red")
        setTimeout(() => {
          camera.zoomIn({duration: 500})
        }, 900);
        if(query.length > 2)
        setTimeout(() => {
          camera.zoomIn({duration: 500})
        }, 900);
        setTimeout(() => {
          camera.zoomIn({duration: 500})
        }, 1700);
  }
//   console.log(groupsToView)
  if(groupsToView.length >0){
    let nodes = graph.nodes()
    let passed = []
    let failed = []
    groupsToView.map(a => passed = [...passed, ...nodes.filter(b => b.startsWith(a))] )
    graph.forEachNode(node => { graph.setNodeAttribute(node, 'hidden', !passed.includes(node))})
    // console.log(passed)
  }
    eventRegistry({
        clickNode: ({node}) => {
          const liveGraph = sigma.getGraph();

          // Hide all edges
          liveGraph.forEachEdge((edge) => {
            liveGraph.setEdgeAttribute(edge, 'hidden', true);
          });

          // Highlight only children (no parent, no grandchildren)
          const children = [...liveGraph.nodes()].filter(
            nod =>
              nod.startsWith(node) &&
              nod.length === node.length + (nod.includes('.') || nod.includes('_') ? 2 : 1)
          );
          const highlightedNodes = [node, ...children];

          // Set color for highlighted nodes
          highlightedNodes.forEach(nod => {
            liveGraph.setNodeAttribute(
              nod,
              "color",
              `rgba(${darkColors[nod[0] !== 'I' ? +nod[0] : +nod[1] + 7].join(',')})`
            );
          });

          // Show only edges attached to highlighted nodes
          liveGraph.forEachEdge((edge, attributes, source, target) => {
            if (highlightedNodes.includes(source) && highlightedNodes.includes(target)) {
              liveGraph.setEdgeAttribute(edge, 'hidden', false);
            }
          });

          // Dim all other nodes
          liveGraph.forEachNode(nod => {
            if (!highlightedNodes.includes(nod)) {
              liveGraph.setNodeAttribute(nod, "color", 'rgb(143, 143, 143, 0.7)');
            }
          });

          // Show occupation details if applicable
          if(node.includes('.') || node.includes('_')){
              const clickedOccupationId = liveGraph.getNodeAttribute(node, 'id')
              const clickedOccupationName = liveGraph.getNodeAttribute(node, 'label')
              const SKILLID = occupationSkills.filter(val => val.OCCUPATIONID === clickedOccupationId).map(val => [val.SKILLID, val.RELATIONTYPE])
              const skillsRequired = Skills.filter(val => SKILLID.map(el => el[0]).includes(val.ID))
              const essentialSkills = skillsRequired.filter(val => SKILLID.some(([id, type]) => val.ID === id && type !== 'optional')).map(val => val.PREFERREDLABEL)
              const optionalSkills = skillsRequired.filter(val => SKILLID.some(([id, type]) => val.ID === id && type === 'optional')).map(val => val.PREFERREDLABEL)
              if (onShowOccupation) {
                onShowOccupation(clickedOccupationName, clickedOccupationId, essentialSkills, optionalSkills)
              }
          }
        },
        // enterNode: ({node}) => {
        //   const liveGraph = sigma.getGraph()
        //   const originalColor = liveGraph.getNodeAttribute(node, 'originalColor')
        //   liveGraph.forEachNode( val => {
        //     val.startsWith(node) ? liveGraph.setNodeAttribute(val, 'color', originalColor) : liveGraph.setNodeAttribute(val, 'color', 'rgb(143, 143, 143, 0.8)')
        //     for(let i = 1; i <= node.length; i++) {
        //       const parentCode = node[0] !== 'I' ? node.slice(0, i) : node.slice(0, i+1)
        //       if('._'.includes(parentCode.slice(-1))) continue
        //       liveGraph.setNodeAttribute(parentCode, 'color', originalColor)
        //     }
        //   })
        //   // liveGraph.forEachEdge((edge, attributes, source, target) =>{
        //   //   if(source === node.slice(0, node.length-1) || source === node.slice(0, node.length - 2)) {
        //   //     liveGraph.setEdgeAttribute(node.slice(0,node.length-1), node, 'color', originalColor)
        //   //     liveGraph.setEdgeAttribute(node.slice(0,node.length-1), node, 'size', 20)
        //   //   } else {
        //   //     // liveGraph.setEdgeAttribute(source, target, 'hidden',true)
        //   //   }
        //   // })
        // },
        // leaveNode: ({node}) => {
        //   const liveGraph = sigma.getGraph()
        //   let color
        //   liveGraph.forEachNode( val => {
        //     if(val.includes('.') || val.includes('_')){
        //       color = val[0] !== 'I' ? `rgba(0, 100, 0, ${val.length/10})` : `rgba(44, 33, 146,${val.length/10})`
        //     } else {
        //       // console.log(darkColors);
        //       if(val.length === 1){
        //         color = `rgba(${darkColors[+val[0]].join(',')})`
        //       } else if(val.length === 2 && val[0] === 'I'){
        //         color = `rgba(${darkColors[+val[1] + 7].join(',')})`
        //       } else {
        //         color = val[0] !== 'I' ? `rgba(0, 100, 0, ${1 - val.length/10})` : `rgba(44, 33, 146,${1 - val.length/10})`
        //       }
        //     }
        //     liveGraph.setNodeAttribute(val, 'color', color)
        //   })
        // }
    })
    
    const positions = circlepack(graph);
    graph.forEachNode((node) => {
        graph.setNodeAttribute(node, "x",  positions[node].x);
        graph.setNodeAttribute(node, "y",  positions[node].y);
        // graph.setNodeAttribute(node, "x", node[0] !== 'I' ? +node[0] * 2 : -((+node[1] - 2) * 2));  
        // graph.setNodeAttribute(node, "y", node[0] !== 'I' ? node.length : node.length - 1);
    });

  //   forceAtlas2.assign(graph, {
  //   iterations: 500,
  //   settings: {
  //     gravity: 0.2,
  //     scalingRatio: 100,
  //     outboundAttractionDistribution: false,
  //     linLogMode: false,
  //     adjustSizes: false,
  //     barnesHutOptimize: true,
  //     barnesHutTheta: 0.5,
  //     jitterTolerance: 1,
  //   },
  // });


  // noverlap.assign(graph, {
  //   gridSize: 30,
  //   margin: 50,
  //   expansion: 1.1,
  //   ratio: 1.0,
  //   iterations: 200, // how many iterations to run
  // })

    loadGraph(graph);
  }, [loadGraph, onShowOccupation, onCloseOccupation, query, groupsToView]);
  
  return null;
};

export const TabiaGraph = ({ onShowOccupation, onCloseOccupation }) => {
  return (
    <SigmaContainer settings={{renderLabels: false}} style={{backgroundColor: 'whitesmoke'}}>
      <GraphComponent onShowOccupation={onShowOccupation} onCloseOccupation={onCloseOccupation} />
      <ControlsContainer position="bottom-right">
        <MiniMap width="100px" height="100px"/>
        {/* <LayoutForceAtlas2Control 
        autoRunFor={18000}
        settings={{
          gravity: 0,
          scalingRatio: 100,
          strongGravityMode: false,
          edgeWeightInfluence: 0,
          linLogMode: false,
          slowDown: 1,
          adjustSizes: true
        }
        } */}
        {/* /> */}
      </ControlsContainer>
    </SigmaContainer>
  );
};