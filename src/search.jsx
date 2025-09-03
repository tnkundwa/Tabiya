import { useEffect, useState } from "react";
import occupationalGroups from "./dataset/occupation_groups"
import occupations from "./dataset/occupations"
import { useSearchStore } from "./store"

function Search (){
    const { setQuery, query, groupsToView, setGroupsToView } = useSearchStore();
    const [input, setInput] = useState("");
    const [selectedView, setSelectedView] = useState([])
    // const [selectAll, setSelectAll ] = useState(true)

    useEffect(()=> {
        setGroupsToView(selectedView)
    }, [selectedView])
    
    const bigGroup = /(^\d$)|(^[A-Z]\d$)/g
    let allGroups = [...new Set(occupationalGroups.filter(a => bigGroup.test(a.CODE)))]

    // console.log(allGroups);
    
    const inputChange = (e) => setInput(e.target.value)
    const searchClick = () =>  {
        setQuery(`${input.split(' ').slice(-1)}`);
        setInput("")
    }
    const checkClick  =(e)=> {
        let name = e.target.name
        if(e.target.checked && !selectedView.includes(name)) setSelectedView([...selectedView, name])
        if(!e.target.checked && selectedView.includes(name)) setSelectedView([...selectedView].filter(a => a !== name))

    }


    // console.log(selectedView);
    // console.log(groupsToView);
    
     

    return (
        <div className=" absolute z-20 " >
            
            <div className=" block">
                <input list="search-list" className="border-none w-60 bg-white" onChange={inputChange} placeholder="Search here" value={input} />
                <datalist id="search-list" className="border-3 border-white">
                    {
                        [...occupationalGroups, ...occupations].map(a =><option key={a.ID} value={a.OCCUPATIONTYPE?`${a.PREFERREDLABEL} ${a.CODE}`:`${a.PREFERREDLABEL} ${a.CODE}` }/>)
                    }
                </datalist>
                <button type="submit" onClick={searchClick} className="w-20 h-10 rounded-2xl bg-blue-400">Search</button>
            </div>
            {/* clustering */}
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
    )
}
export default Search