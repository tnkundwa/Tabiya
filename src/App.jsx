import OccupationDetail from "./OccupationDetail.jsx"
import { TabiaGraph } from "./TabiyaGraph"
import React, { useState } from "react"
import occupations from "./dataset/occupations.json"
import occupationSkills from "./dataset/occupation_to_skill_relations.json"
import Skills from "./dataset/skills.json"
import skillToSkill from "./dataset/skill_to_skill_relations.json"
// import Search from "./search.jsx"
import { Header } from "./header"
import DescriptionSection from "./DescriptionSection"


function App (){
  const [showModal, setShowModal] = useState(false)
  const [occupationName, setOccupationName] = useState("")
  const [essentialSkills, setEssentialSkills] = useState([])
  const [occupationDescription, setOccupationDescription] = useState();
  const [occupationId, setOccupationId] = useState();
  const [optionalSkills, setOptionalSkills] = useState([])
  const [skillView, setSkillView] = useState(null)
  const [occupationsForSkill, setOccupationsForSkill] = useState([])
  const [hoverEnabled, setHoverEnabled] = useState(true); // <-- add this

  const handleShowOccupation = (name, id, description, essential, optional) => {
    setOccupationName(name)
    setOccupationId(id)
    setOccupationDescription(description)
    setEssentialSkills(essential)
    setOptionalSkills(optional)
    setSkillView(null)
    setShowModal(true)
  }

  const handleClose = () => setShowModal(false)

  const handleSkillClick = (skillLabel) => {
    const skillObj = Skills.find(s => s.PREFERREDLABEL === skillLabel)
    // const skillsRequiringID = skillToSkill.filter(val => skilllObj.ID === skillView.skillId) : []
    // const skillsRequiring = skillsRequiredID ? Skills.filter(val => skillsRequiredID.includes(val.ID)) : []
    if (!skillObj) return
    const skillsRequiringID = skillToSkill.filter(val => val.REQUIREDID === skillObj.ID).map(val => val.REQUIRINGID)
    const skillsRequiring = Skills.filter(val => skillsRequiringID.includes(val.ID))
    setSkillView({ skillId: skillObj.ID, skillLabel: skillObj.PREFERREDLABEL, skillsRequiring, DESCRIPTION: skillObj.DESCRIPTION })
    const occIds = occupationSkills.filter(os => os.SKILLID === skillObj.ID).map(os => os.OCCUPATIONID)
    const occLabels = occupations.filter(o => occIds.includes(o.ID)).map(o => o.PREFERREDLABEL)
    setOccupationsForSkill(occLabels)
  }

  const handleGoBack = () => setSkillView(null)

  const handleOccupationClick = (occupationLabel) => {
    const occ = occupations.find(o => o.PREFERREDLABEL === occupationLabel)
    if (!occ) return
    const SKILLID = occupationSkills.filter(val => val.OCCUPATIONID === occ.ID).map(val => [val.SKILLID, val.RELATIONTYPE])
    const skillsRequired = Skills.filter(val => SKILLID.map(el => el[0]).includes(val.ID))
    const essentialSkills = skillsRequired.filter(val => SKILLID.some(([id, type]) => val.ID === id && type !== 'optional')).map(val => val.PREFERREDLABEL)
    const optionalSkills = skillsRequired.filter(val => SKILLID.some(([id, type]) => val.ID === id && type === 'optional')).map(val => val.PREFERREDLABEL)
    handleShowOccupation(occ.PREFERREDLABEL, occ.ID, occ.DESCRIPTION, essentialSkills, optionalSkills)
  }

  return (
    <div className="w-screen h-screen overflow-hidden">
      
      <OccupationDetail
        show={showModal}
        onClose={handleClose}
        occupationName={occupationName}
        occupationDescription = {occupationDescription}
        occupationId={occupationId}
        essentialSkills={essentialSkills}
        optionalSkills={optionalSkills}
        skillView={skillView}
        occupationsForSkill={occupationsForSkill}
        onSkillClick={handleSkillClick}
        onGoBack={handleGoBack}
        onOccupationClick={handleOccupationClick}
      />
      {/* <Search /> */}
            <div className="z-11">
              <Header/>
            </div>
            <div className="flex flex-wrap w-screen h-full">
              <div className="overflow-y-scroll bg-[#f5f5f5] px-5 lg:w-1/4 h-120 z-10">
                <DescriptionSection hoverEnabled={hoverEnabled} setHoverEnabled={setHoverEnabled} /> {/* pass as props */}
              </div>
              <div className="w-screen lg:w-3/4 h-2/3 lg:h-full">
                <TabiaGraph onShowOccupation={handleShowOccupation} onCloseOccupation={handleClose} hoverEnabled={hoverEnabled} setHoverEnabled={setHoverEnabled} />
              </div>
            </div>
    </div>
  )
}
export default App