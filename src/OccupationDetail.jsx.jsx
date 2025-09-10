import React, { useRef, useEffect, useState } from 'react'
import occupationMarketDemand from "./dataset/occupation_market_demand.json"
import skillToSkill from "./dataset/skill_to_skill_relations.json"
import Skills from "./dataset/occupation_to_skill_relations.json"

const OccupationDetail = ({
  show,
  onClose,
  occupationName,
  occupationId,
  occupationDescription,
  essentialSkills = [],
  optionalSkills = [],
  skillView,
  occupationsForSkill = [],
  onSkillClick,
  onGoBack,
  onOccupationClick
}) => {
  const modalRef = useRef(null);
  const [position, setPosition] = useState({ x: window.innerWidth - window.innerWidth/2.7, y: window.innerHeight * 0.1 });
  const [dragging, setDragging] = useState(false);
  const [demand, setDemand] = useState(true);
  const [essential, setEssential] = useState(false);
  const [optional, setOptional] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const marketDemand = occupationMarketDemand.filter(val => val.occupation === occupationId)[0];

  const handleViewDemand =()=> {
    setDemand(true)
    setEssential(false)
    setOptional(false)
  }
  const handleViewEssential =()=> {
    setDemand(false)
    setEssential(true)
    setOptional(false)
  }
  const handleViewOptional =()=> {
    setDemand(false)
    setEssential(false)
    setOptional(true)
  }
  // Close modal when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        onClose();
      }
    }
    if (show) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [show, onClose]);

  // Drag logic
  useEffect(() => {
    function handleMouseMove(e) {
      if (dragging) {
        setPosition({
          x: e.clientX - offset.x,
          y: e.clientY - offset.y
        });
      }
    }
    function handleMouseUp() {
      setDragging(false);
    }
    if (dragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    }
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [dragging, offset]);
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-end">
      <div
        ref={modalRef}
        className="pointer-events-auto bg-white rounded-xl shadow-2xl w-1/3 max-h-[80vh] overflow-y-auto mx-8 flex flex-col py-2 border-gray-200 border-2"
        style={{
          position: 'absolute',
          left: position.x,
          top: position.y,
          bottom: 'auto'
        }}
      >
        <div
          className="flex justify-between items-center p-4  cursor-move select-none"
          onMouseDown={e => {
            setDragging(true);
            const rect = modalRef.current.getBoundingClientRect();
            setOffset({
              x: e.clientX - rect.left,
              y: e.clientY - rect.top
            });
          }}
        >
          {skillView ? (
            <button
              className="text-gray-500 hover:text-gray-700 text-2xl font-bold mr-2"
              onClick={onGoBack}
              aria-label="Go Back"
            >
              &#8592;
            </button>
          ) : null}
          <h2 className="text-xl font-bold flex-1">
            {skillView ? skillView.skillLabel[0].toUpperCase() + skillView.skillLabel.slice(1) : occupationName[0].toUpperCase() + occupationName.slice(1)}
          </h2>
          <button
            className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
            onClick={onClose}
            aria-label="Close"
          >
            &times;
          </button>
        </div>
        {!skillView && (<div className='flex bg-gray-200 rounded-xl justify-center  '>
          <button onClick={handleViewDemand} className={`cursor-pointer py-2 text-sm px-[0.8rem] ${demand?"bg-green-400": "bg-gray-200"} transition-all ease-in-out duration-500 rounded-xl`}>Market Demand</button>
          <button onClick={handleViewEssential} className={`cursor-pointer py-2 text-sm px-[0.8rem] ${essential?"bg-green-400": "bg-gray-200"} transition-all ease-in-out duration-500 rounded-xl `}>Essential Skills ({essentialSkills.length})</button>
          <button onClick={handleViewOptional} className={`cursor-pointer py-2 text-sm px-[0.8rem] ${optional?"bg-green-400": "bg-gray-200"} transition-all ease-in-out duration-500 rounded-xl`}>Optional Skills ({optionalSkills.length})</button>
        </div>)}
        <div className="p-4 text-left flex-1">
          {skillView ? (
            <>
              <p className="mb-2 font-semibold">Fundamental skills for {skillView.skillLabel}</p>
              <div className=''>
                {skillView.skillsRequiring.length ?(
                  // <div className="flex flex-wrap ">
                  //   {skillView.skillsRequiring.map(val => <li className="cursor-pointer flex rounded-xl shadow-md p-2 bg-[rgba(0,0,0,0.05)] m-1  text-[#08294E] transition-all ease-in-out duration-200 font-semibold hover:scale-105">{val.PREFERREDLABEL}</li>)}
                  // </div >
                  <ul className='list-disc pl-10'>
                    {skillView.skillsRequiring.map(val => <li className="">{val.PREFERREDLABEL}</li>)}
                  </ul>
                ) : <p className='text-gray-500'>No other skills required to achieve {skillView.skillLabel} skill</p>}
              </div>
              <p className="mb-2 font-semibold">Occupations requiring this skill:</p>
              <div className='flex flex-wrap'>
                {occupationsForSkill.map((occ, idx) => (
                  <div
                    key={occ}
                    className="cursor-pointer flex rounded-xl shadow-md p-2 bg-[rgba(0,0,0,0.05)] m-1  text-[#08294E] transition-all ease-in-out duration-200 font-semibold hover:scale-105"
                    onClick={() => onOccupationClick(occ)}
                  >
                    {occ}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              {demand && (<div className="mb-2">
                <h2 className="font-bold">Market Demand:</h2>
                <span className="font-semibold">Description</span><br />
                <p>{marketDemand.demand_description}</p>
                <span className="font-semibold">Growth outlook: <span className={`rounded-lg p-1 ${marketDemand.growth_outlook === "High"?"bg-green-400": marketDemand.growth_outlook=== "Moderate" || marketDemand.growth_outlook=== "Stable"? "bg-blue-400": "bg-red-400"}`}>{ marketDemand.growth_outlook }</span></span><br />
                <span className="font-semibold">World wide annual Salary range:</span> { marketDemand.salary_usd_low }-{marketDemand.salary_usd_high} <br />
                <span className="font-semibold">Preferrable Qualifications:</span>
                <ul className='ml-10 list-decimal'>
                  {marketDemand.preferred_qualifications.map(val => <li className=''>{val}</li>)}
                </ul>
                <span className="font-semibold">Countries with high demand:</span>
                <ul className='ml-10 list-decimal'>
                  {marketDemand.high_demand_countries.map(val => <li className=''>{val}</li>)}
                </ul>
              </div>)}
              {essential && (<div className="mb-2 ">
                <span className="font-semibold">Essential Skills:</span>{' '}
                <div className='flex flex-wrap'>
                  {essentialSkills.map((skill, idx) => (
                    <div
                      className="cursor-pointer p-2 m-1 shadow-md bg-[rgba(0,0,0,0.05)] rounded-xl text-[#08294E] transition-all ease-in-out duration-200 font-semibold hover:scale-105"
                      onClick={() => onSkillClick(skill)}
                    >
                      {skill}
                    </div>
                  ))}
                </div>
              </div>)}
              {optional && (<div className=''>
                <span className="font-semibold">Optional Skills:</span>{' '}
                <div className='flex flex-wrap'>
                  {optionalSkills.map((skill, idx) => (
                    <div
                      className="cursor-pointer flex rounded-xl shadow-md p-2 bg-[rgba(0,0,0,0.05)] m-1  text-[#08294E] transition-all ease-in-out duration-200 font-semibold hover:scale-105"
                      onClick={() => onSkillClick(skill)}
                    >
                      {skill}
                    </div>
                  ))}
                </div>
              </div>)}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default OccupationDetail
