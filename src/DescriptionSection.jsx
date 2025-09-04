import React, { useEffect, useState } from 'react';
import occupationalGroups from "./dataset/occupation_groups";
import { useSearchStore } from "./store"


const DescriptionSection = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [howItWorks, sethowItWorks] = useState(false);
  const [Legend, setLegend] = useState(false)
  const [clusters, setClusters] = useState(false)
  const [selectedView, setSelectedView] = useState([])
  const { setGroupsToView } = useSearchStore();

  useEffect(() => {
    setGroupsToView(selectedView)
  }, [selectedView])



  const checkClick = (e) => {
    let name = e.target.name
    if (e.target.checked && !selectedView.includes(name)) setSelectedView([...selectedView, name])
    if (!e.target.checked && selectedView.includes(name)) setSelectedView([...selectedView].filter(a => a !== name))

  }
  const bigGroup = /(^\d$)|(^[A-Z]\d$)/g
  let allGroups = [...new Set(occupationalGroups.filter(a => bigGroup.test(a.CODE)))]

  const toggleDescription = () => {
    setIsOpen(!isOpen);
  };
  const toggleHowitWorks = () => {
    sethowItWorks(!howItWorks);
  };
  const toggleLegend = () => {
    setLegend(!Legend)
  }
  const toggleClusters = () => {
    setClusters(!clusters)
  }


  return (
    <div className="section bg-white mx-2 border-r-1 border-gray-400 px-2 h-screen overflow-y-auto ">
      <h2 className='text-lg font-bold py-4'>Visualization Guide</h2>
      <div className='border-b-1 border-gray-400 pr-2'>
        <div onClick={toggleDescription} className="section-header flex justify-between py-5 cursor-pointer text-sm "> <h1 className='font-semibold'>Description</h1> <span>{isOpen ? '▲' : '▼'} </span></div>
        {isOpen && (
          <div className="section-content text-sm py-4 ">
            <p className=' p-2'>
              This tool visualizes the relationships between occupations and the skills they require. Each node represents either an occupation or a skill, and edges (lines) represent associations between them.
            </p>
            <p className=' p-2'>
              By exploring the graph, you can see how different careers are connected through shared skills, identify skill gaps, and discover career transition pathways.
            </p>
          </div>
        )}

      </div>

      <div className='border-b-1 border-gray-400 pr-2'>
        <div onClick={toggleHowitWorks} className="section-header flex justify-between py-5 cursor-pointer text-sm "> <h1 className='font-semibold'>How it works</h1> <span>{howItWorks ? '▲' : '▼'} </span></div>
        {howItWorks && (
          <div className="section-content text-sm py-4 ">
            <ul className='p-2 pl-5 list-disc'>
              <li> <span className='font-semibold'>Click on nodes </span> to view details (occupation name, skill description)</li>
              <li> <span className='font-semibold'>Hover over a node </span> to highlight its connections</li>
              <li> <span className='font-semibold'>Edges represent </span> requirements or associations (e.g., Skill → Occupation)</li>
              <li> <span className='font-semibold'>Use the right-side filters </span> to explore clusters, categories, or search for specific occupations/skills</li>
              <li> <span className='font-semibold'>Node size </span>  indicates importance (larger nodes have more connections)</li>
            </ul>
          </div>
        )}

      </div>
      <div className='border-b-1 border-gray-400 pr-2'>
        <div onClick={toggleLegend} className="section-header flex justify-between py-5 cursor-pointer text-sm "> <h1 className='font-semibold'>Legend</h1> <span>{Legend ? '▲' : '▼'} </span></div>
        {Legend && (
          <div className="section-content text-sm py-2 ">
            <ul className='p-2'>
              <li>🟢Seen economy</li>
              <li>💜unseen economy</li>
            </ul>
          </div>
        )}
      </div>
      <h2 className='text-lg font-bold py-4'>Filters & Controls</h2>
      <div className='border-b-1 border-gray-400 pr-2'>
        <div onClick={toggleClusters} className="section-header flex justify-between py-5 cursor-pointer text-sm "> <h1 className='font-semibold'>Clusters</h1> <span>{clusters ? '▲' : '▼'} </span></div>
        {clusters && (
          <div className="section-content text-sm ">
            {/* clustering  */}
            <div className="bg-white w-68">
              <h2>Select What to See on the Graph </h2>
              <form action="">
                {/* <input onClick={selectAll} type="checkbox" name="" id=""  /> Select All */}
                {allGroups.map(a => {
                  return (<label className="block">
                    <input type="checkbox" name={a.CODE} value={a.PREFERREDLABEL} onChange={checkClick} />
                    {` ${a.PREFERREDLABEL}`}
                  </label>)
                })}

              </form>

            </div>
          </div>
        )}

      </div>

    </div>
  );
};

export default DescriptionSection;