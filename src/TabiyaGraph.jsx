import Graph from "graphology";
import { SigmaContainer, useLoadGraph, useRegisterEvents, useSigma, useCamera } from "@react-sigma/core";
import "@react-sigma/core/lib/style.css";
import { useEffect } from "react";
import { circlepack, circular, random } from "graphology-layout";
import occupationGroups from "./dataset/occupation_groups.json"
import occupations from "./dataset/occupations.json"
import Skills from "./dataset/skills.json"
import skillToSkill from "./dataset/skill_to_skill_relations.json"
import occupationSkills from "./dataset/occupation_to_skill_relations.json"
import { useSearchStore } from "./store.jsx";

export const GraphComponent = ({ onShowOccupation, onCloseOccupation }) => {
  const sigma = useSigma()
  const sigmaCam = sigma.getCamera()
  const camera = useCamera()
  const loadGraph = useLoadGraph();
  const eventRegistry = useRegisterEvents()
  const {query, groupsToView} = useSearchStore();
  useEffect(() => {
    const graph = new Graph();
    for(let item of occupationGroups){
        graph.addNode(item.CODE, {label: item.PREFERREDLABEL, code: item.CODE, id: item.ID, color: item.CODE[0] !== 'I' ? `rgba(0, 100, 0, ${1 - item.CODE.length/10})` : `rgba(44, 33, 146,${1 - item.CODE.length/10})`, size: item.CODE[0] !== 'I' ? 20/item.CODE.length : 20/(item.CODE.length - 1)})
    }
    for(let item of occupations){
        graph.addNode(item.CODE, {label: item.PREFERREDLABEL, code: item.CODE, id: item.ID, color: item.CODE[0] !== 'I' ? `rgba(0, 100, 0, ${item.CODE.length/10})` : `rgba(44, 33, 146,${item.CODE.length/10})`, size: item.CODE[0] !== 'I' ? 20/item.CODE.length : 20/(item.CODE.length - 1)})
    }
    for(let item of occupationGroups){
        if(item.CODE.length === 1){
            // graph.setNodeAttribute(item.CODE, "color", "orange")
            // graph.addEdge('Occupations', item.CODE)
        } else{
            if(item.CODE[0] !== 'I' ){
                graph.addEdge(item.CODE.slice(0, item.CODE.length-1), item.CODE)
            }else{
                if(item.CODE.length === 2){
                    // graph.setNodeAttribute(item.CODE, "color", "darkblue")
                } else {
                    graph.addEdge(item.CODE.slice(0, item.CODE.length-1), item.CODE, { color: 'rgba(0, 42, 255, 0.4)'})
                }
            }
        }
    }
    for(let item of occupations){
        if(item.CODE.length > 2){
            const accSeparator = '._'
            graph.addEdge(item.CODE.slice(0, accSeparator.includes(item.CODE.slice(-2)[0]) ? item.CODE.length-2 : item.CODE.length-1), item.CODE)
        }
    }
    
  //Search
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
        const liveGraph = sigma.getGraph()

        camera.gotoNode(node, { duration: 1000 });
        setTimeout(() => {
            camera.zoomIn({duration: 500})
        }, 900);

        const unConnected = [...liveGraph.nodes()].filter(nod => !nod.startsWith(node))
        unConnected.forEach(nod => liveGraph.setNodeAttribute(nod, "hidden", true))

        const connected = [...liveGraph.nodes()].filter(nod => nod.startsWith(node))
        connected.forEach(nod => liveGraph.edges(nod).forEach(edge => liveGraph.setEdgeAttribute(edge,  "size", 10) ))

      
            liveGraph.setNodeAttribute(node, "color", "black")
            if(node.includes('.') || node.includes('_')){
                const clickedOccupationId = liveGraph.getNodeAttribute(node, 'id')
                const clickedOccupationName = liveGraph.getNodeAttribute(node, 'label')
                const SKILLID = occupationSkills.filter(val => val.OCCUPATIONID === clickedOccupationId).map(val => val.SKILLID)
                const skillsRequired = Skills.filter(val => SKILLID.includes(val.ID))
                // const essentialSkills = skillsRequired.map(skill => skill.PREFERREDLABEL)
                const essentialSkills = []
                const optionalSkills = []
                for(let skill of skillsRequired){
                   const rel = skillToSkill.filter(val => val.REQUIREDID === skill.ID)
                   if(rel.length) {
                    for(let val of rel){
                        val.RELATIONTYPE === 'optional' ? optionalSkills.push(skill.PREFERREDLABEL) : essentialSkills.push(skill.PREFERREDLABEL)
                    }
                   } else {
                    essentialSkills.push(skill.PREFERREDLABEL)
                   }
                }
                // console.log( essentialSkills.length, optionalSkills.length, node,skillsRequired.map(val => val.PREFERREDLABEL))
                // console.log(essentialSkills, optionalSkills);
                if (onShowOccupation) {
                  onShowOccupation(clickedOccupationName, clickedOccupationId, essentialSkills, optionalSkills)
                }
            } else {
                console.log('zoom');
            }
        }
    })
    
    const positions = circlepack(graph);
    graph.forEachNode((node) => {
        graph.setNodeAttribute(node, "x", positions[node].x);
        graph.setNodeAttribute(node, "y", positions[node].y);
    });
    loadGraph(graph);
  }, [loadGraph, onShowOccupation, onCloseOccupation, query, groupsToView]);
  
  return null;
};

export const TabiaGraph = ({ onShowOccupation, onCloseOccupation }) => {
  return (
    <SigmaContainer settings={{renderLabels: false}}>
      <GraphComponent onShowOccupation={onShowOccupation} onCloseOccupation={onCloseOccupation} />
    </SigmaContainer>
  );
};