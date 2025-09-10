import React, { useEffect, useState } from 'react';
import occupationalGroups from "./dataset/occupation_groups";
import { useSearchStore } from "./store"
import ToggleSwitch from "./ToggleSwitch"

const  darkColors = ["#1a237e", "#004d40", "#263238", "#4a148c", "#b71c1c", "#6d4c41", "#37474f", "#880e4f", "#3e2723", "#0d47a1", "#01579b", "#33691e", "#827717", "#c62828", "#1b5e20"];

const DescriptionSection = ({ hoverEnabled, setHoverEnabled }) => { // accept as props
  const [isOpen, setIsOpen] = useState(false);
  const [howItWorks, sethowItWorks] = useState(false);
  const [Legend, setLegend] = useState(true)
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
    <div className="section text-[#08294E] px-2  ">
      <h2 className='text-lg text-[#08294E] font-bold text-center py-4'>Visualization Guide</h2>
      <div className={`rounded-2xl my-3 px-4 ${!isOpen? "bg-gradient-to-b from-white  to-[#00FF91]": ""}`}>
        <div onClick={toggleDescription} className="section-header  flex justify-between py-5 cursor-pointer text-sm"> <h1 className='font-bold'>Description</h1> <span className={`transition-all ease-in-out duration-500 ${isOpen? "rotate-180":"rotate-none"}`}>▼</span></div>
        {/* {isOpen && ( */}
          <div className={`section-content text-sm transition-all ease-in-out duration-500 overflow-hidden  ${isOpen ? "py-4 max-h-[300px]" : "opacity-0 max-h-0"} `} >
            <p className=' p-2'>
              This tool visualizes the relationships between occupations and the skills they require. Each node represents either an occupation or a skill, and edges (lines) represent associations between them.
            </p>
            <p className=' p-2'>
              By exploring the graph, you can see how different careers are connected through shared skills, identify skill gaps, and discover career transition pathways.
            </p>
          </div>
        {/* )} */}

      </div>

      <div className={`rounded-2xl my-3 px-4 ${!howItWorks? "bg-gradient-to-b from-white  to-[#00FF91]": ""}`}>
        <div onClick={toggleHowitWorks} className="section-header flex justify-between py-5 cursor-pointer text-sm "> <h1 className='font-bold'>How It Works</h1> <span className={`transition-all ease-in-out duration-500 ${howItWorks? "rotate-180":"rotate-none"}`}>▼</span></div>
        {/* {howItWorks && ( */}
          <div className={`section-content text-sm overflow-hidden transition-all ease-in-out duration-500  ${howItWorks ? "py-4 max-h-[300px]" : "opacity-0 max-h-0"} `}  >
            <ul className='p-2 pl-5 list-disc'>
              <li> <span className='font-semibold'>Click on nodes </span> to view details (occupation name, skill description)</li>
              <li> <span className='font-semibold'>Hover over a node </span> to highlight its connections</li>
              <li> <span className='font-semibold'>Edges represent </span> requirements or associations (e.g., Skill → Occupation)</li>
              <li> <span className='font-semibold'>Use the right-side filters </span> to explore clusters, categories, or search for specific occupations/skills</li>
              <li> <span className='font-semibold'>Node size </span>  indicates importance (larger nodes have more connections)</li>
            </ul>
          </div>
        {/* )} */}

      </div>
      <div className={`rounded-2xl my-3 px-4 ${!Legend? "bg-gradient-to-b from-white  to-[#00FF91]": ""}`}>
        <div onClick={toggleLegend} className="section-header flex justify-between py-5 cursor-pointer text-sm "> <h1 className='font-bold'>Legend</h1> <span className={`transition-all ease-in-out duration-500 ${Legend? "rotate-180":"rotate-none"}`}>▼</span></div>
        {/* {Legend && ( */}
          <div className={`section-content text-sm overflow-hidden transition-all ease-in-out duration-500  ${Legend ? "py-4 max-h-[300px]" : "opacity-0 max-h-0"} `}>
            <ul className='p-2'>
              <li className='font-medium'> <div className='rounded-xl inline-block w-8 h-4 bg-green-500'></div> Formal Occupation</li>
              <li className='font-medium'> <div className='rounded-xl inline-block w-8 h-4 bg-purple-500'></div> Informal Occupation</li>
            </ul>
          </div>
        {/* )} */}
      </div>
      <h2 className='text-lg font-bold text-[#08294E] text-center py-4'>Filters & Controls</h2>
      <div className={`rounded-2xl my-3 px-4 ${!clusters? "bg-gradient-to-b from-white  to-[#00FF91]": ""}`}>
        <div onClick={toggleClusters} className="section-header flex justify-between py-5 cursor-pointer text-sm "> <h1 className='font-bold'>Clusters</h1> <span className={`transition-all ease-in-out duration-500 ${clusters? "rotate-180":"rotate-none"}`}>▼</span></div>
        {/* {clusters && ( */}
          <div className={`section-content text-sm overflow-hidden transition-all ease-in-out duration-500  ${clusters ? "py-4 " : "opacity-0 max-h-0"} `}>
            <div className=" w-68">
              <h2 className='my-4 font-bold text'>Select What to See on the Graph </h2>
              <form className="">
                {allGroups.map(a => {
                  return (<label className="cursor-pointer hover:scale-106 transition-all duration-600 ease-in-out mb-3 block shadow-md py-1 rounded-xl w-60 font-semibold flex items-center">
                    <input type="checkbox" name={a.CODE} value={a.PREFERREDLABEL} style={{backgroundColor: !isNaN(a.CODE)? darkColors[a.CODE]: darkColors[+a.CODE[1]+ 7]}} onChange={checkClick} className={`transition-all ease-in-out duration-500 appearance-none cursor-pointer border text-white font-semibold p-2 rounded-full checked:after:text-sm checked:px-1 checked:py-0 mx-2 checked:after:content-["✓"]  `}/>
                    {` ${a.PREFERREDLABEL}`}
                  </label>)
                })}

              </form>

            </div>
          </div>
        {/* )} */}

      </div>
      {/* <div className="my-6 flex items-center justify-center">
        <span className="mr-3 font-semibold">Enable Hover</span>
        <ToggleSwitch initial={hoverEnabled} onToggle={setHoverEnabled} />
      </div> */}
    </div>
  );
};

export default DescriptionSection;