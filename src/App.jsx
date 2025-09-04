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
  const [occupationId, setOccupationId] = useState();
  const [optionalSkills, setOptionalSkills] = useState([])
  const [skillView, setSkillView] = useState(null)
  const [occupationsForSkill, setOccupationsForSkill] = useState([])

  const handleShowOccupation = (name, id, essential, optional) => {
    setOccupationName(name)
    setOccupationId(id)
    setEssentialSkills(essential)
    setOptionalSkills(optional)
    setSkillView(null)
    setShowModal(true)
  }

  const handleClose = () => setShowModal(false)

  const handleSkillClick = (skillLabel) => {
    const skillObj = Skills.find(s => s.PREFERREDLABEL === skillLabel)
    if (!skillObj) return
    setSkillView({ skillId: skillObj.ID, skillLabel: skillObj.PREFERREDLABEL })
    const occIds = occupationSkills.filter(os => os.SKILLID === skillObj.ID).map(os => os.OCCUPATIONID)
    const occLabels = occupations.filter(o => occIds.includes(o.ID)).map(o => o.PREFERREDLABEL)
    setOccupationsForSkill(occLabels)
  }

  const handleGoBack = () => setSkillView(null)

  const handleOccupationClick = (occupationLabel) => {
    const occ = occupations.find(o => o.PREFERREDLABEL === occupationLabel)
    if (!occ) return
    const skillIds = occupationSkills.filter(os => os.OCCUPATIONID === occ.ID).map(os => os.SKILLID)
    const skillsRequired = Skills.filter(s => skillIds.includes(s.ID))
    const essentialSkills = []
    const optionalSkills = []
    for(let skill of skillsRequired){
      const rel = skillToSkill.filter(val => val.REQUIREDID === skill.ID)
      if(rel.length) {
        for(let val of rel){
          val.RELATIONTYPE === 'optional'
            ? optionalSkills.push(skill.PREFERREDLABEL)
            : essentialSkills.push(skill.PREFERREDLABEL)
        }
      } else {
        essentialSkills.push(skill.PREFERREDLABEL)
      }
    }
    handleShowOccupation(occ.PREFERREDLABEL, occ.ID, essentialSkills, optionalSkills)
  }

  return (
    <div className="w-screen h-screen">
      
      <OccupationDetail
        show={showModal}
        onClose={handleClose}
        occupationName={occupationName}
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
            <div className="w-screen lg:w-1/4 z-10">
              <DescriptionSection/>
            </div>
            <div className="w-screen lg:w-3/4 h-2/3 lg:h-full">
              <TabiaGraph  onShowOccupation={handleShowOccupation} onCloseOccupation={handleClose} />
            </div>
        </div>
    </div>
  )
}
export default App  