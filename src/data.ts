import {dateKey, type Client, type Meeting, type WorkItem, type Workspace} from './model'

export const clients:Client[]=[
  {
    id:'northstar', name:'Northstar', person:'Maya Chen', role:'Head of Marketing',
    message:'Can we review the new homepage and confirm we’re still on track for launch?',
    received:'9:32 AM',
    context:{
      Projects:'Website redesign · 8 of 10 pages approved. The homepage and pricing page need sign-off.',
      Clients:'Maya is the launch approver. Confirm the release window and who will review the final build.',
      Finance:'$12,000 of $18,000 paid. The $6,000 balance is due after design approval.',
      Hiring:'One contract designer needed for launch. Two portfolios are shortlisted.',
      Sales:'A $3,500 monthly support package is under review. Agree on a decision date.'
    }
  },
  {
    id:'forma',name:'Forma',person:'Julian Reed',role:'Creative Director',
    message:'The team likes option B. Can you send the updated invoice before we kick off?',
    received:'9:08 AM',
    context:{
      Projects:'Brand refresh · The team chose direction B. Prepare print and digital exports.',
      Clients:'Julian needs an updated kickoff pack for the new creative team.',
      Finance:'The $4,800 kickoff invoice needs a revised billing address.',
      Hiring:'The existing creative team covers the brief.',
      Sales:'The client is considering a packaging extension worth $2,200.'
    }
  },
  {
    id:'layers',name:'Layers',person:'Elena Park',role:'VP of Product',
    message:'Could we see the revised timeline before signing off on the second sprint?',
    received:'Yesterday, 4:15 PM',
    context:{
      Projects:'Product onboarding · The second sprint is ready for review.',
      Clients:'Elena wants a timeline that includes QA and translation.',
      Finance:'The discovery payment cleared. No outstanding invoices.',
      Hiring:'One product designer is available to start next week.',
      Sales:'An onboarding proposal for $9,500 is awaiting approval.'
    }
  },
  {
    id:'orbit',name:'Orbit Labs',person:'Sam Ellis',role:'Founder',
    message:'Please add a technical interview to the shortlist process. The brief looks good.',
    received:'Yesterday, 3:42 PM',
    context:{
      Projects:'Mobile prototype · Hand-off to engineering is planned for next week.',
      Clients:'Sam approved the product brief and wants weekly demos.',
      Finance:'One $8,200 milestone is scheduled for next week.',
      Hiring:'Three engineers made the shortlist. A technical round is still needed.',
      Sales:'The client asked for a mobile maintenance estimate.'
    }
  },
  {
    id:'lumen',name:'Lumen',person:'Alexis Lane',role:'Operations Lead',
    message:'The new budget is approved. Can you include analytics in the next proposal?',
    received:'Yesterday, 11:20 AM',
    context:{
      Projects:'Reporting dashboard · Discovery starts next week.',
      Clients:'Alexis will introduce the analytics lead at kickoff.',
      Finance:'The team has approved a $24,000 budget.',
      Hiring:'A data analyst will join for the first two weeks.',
      Sales:'Discovery is complete. The proposal needs analytics pricing.'
    }
  }
]
export function getClient(id:string){return clients.find(c=>c.id===id)!}

export const meetings:Meeting[]=[
  {id:'sync',title:'Weekly sync',start:'10:00',end:'10:30',area:'Clients',client:'northstar',agenda:'Review the homepage, agree on launch timing and assign next steps.'},
  {id:'standup',title:'Design standup',start:'11:30',end:'12:00',area:'Projects',agenda:'Check active designs, flag blockers and coordinate reviews with the project team.'},
  {id:'interview',title:'Portfolio review',start:'13:00',end:'13:45',area:'Hiring',client:'orbit',agenda:'Review the engineering shortlist and confirm a format for the technical interview.'},
  {id:'review',title:'Brand review',start:'15:30',end:'16:15',area:'Projects',client:'forma',agenda:'Present direction B, walk through packaging and agree on final exports.'},
  {id:'pipeline',title:'Pipeline catch-up',start:'16:30',end:'17:00',area:'Sales',agenda:'Review open opportunities and set a follow-up date for each proposal.'}
]

export const notices = [
  {id:'n1',area:'Clients',label:'Maya Chen sent a message',client:'northstar',time:'9:32 AM'},
  {id:'n2',area:'Finance',label:'Forma requested an invoice update',client:'forma',time:'9:08 AM'},
  {id:'n3',area:'Projects',label:'Layers requested a revised timeline',client:'layers',time:'Yesterday'},
  {id:'n4',area:'Hiring',label:'Orbit Labs updated the interview plan',client:'orbit',time:'Yesterday'},
] as const

// A repeatable sample morning keeps the call ten minutes away on every visit.
export function createWorkspace():Workspace {
  const day=new Date()
  const today=dateKey(day)
  function item(id:string,title:string,area:WorkItem['area'],client:string,owner:WorkItem['owner'],time:string,description:string,offset=0,done=false):WorkItem{
    const date=new Date(day)
    date.setDate(day.getDate()+offset)
    return {id,title,area,client,owner,date:dateKey(date),time,description,done}
  }
  return {today,view:'Admin',pins:['northstar','forma','layers'],read:[],notes:{},items:[
    item('homepage','Share revised homepage designs','Projects','northstar','us','10:00','Show the new hero and mobile layout on the call. Ask Maya to approve the new direction.'),
    item('invoice','Send updated invoice #1042','Finance','forma','us','11:00','Update the billing address on the $4,800 kickoff invoice and share the revision with Julian.'),
    item('timeline','Approve revised project timeline','Clients','layers','client','11:30','Elena has the latest timeline, including QA. Wait for her approval before scheduling sprint two.'),
    item('shortlist','Review designer shortlist','Hiring','northstar','us','13:00','Compare the two portfolios against the launch brief. Share a recommendation with Maya.'),
    item('support','Sign off on support proposal','Sales','northstar','client','14:00','Maya is reviewing the $3,500 monthly plan. Confirm the decision date during today’s sync.'),
    item('assets','Provide final brand assets','Projects','forma','client','15:00','Julian needs to supply the approved logo files and brand fonts before the review.'),
    item('interviews','Schedule technical interviews','Hiring','orbit','us','16:00','Propose two time slots for the three engineers and include Sam on the invitation.'),
    item('proposal','Update analytics proposal','Sales','lumen','us','17:00','Include setup costs and monthly reporting in the proposal for Alexis.'),
    item('release','Confirm the launch window','Clients','northstar','us','10:00','Agree on a release window with Maya and document the rollback contact.',1),
    item('balance','Approve invoice #1045','Finance','northstar','client','12:00','Ask Maya to confirm the purchase order for the $6,000 milestone.',2),
    item('sprint','Plan the onboarding sprint','Projects','layers','us','11:00','Finalize the sprint backlog once the timeline is signed off.',2),
    item('welcome','Introduce analytics lead','Clients','lumen','client','14:00','Wait for an introduction from Alexis before the discovery session.',2),
    item('prototype','Prepare milestone invoice','Finance','orbit','us','15:00','Confirm hand-off and prepare the $8,200 invoice.',4),
    item('design','Confirm designer availability','Hiring','layers','us','12:00','Verify the proposed start date and share the contract.',3),
    item('package','Estimate packaging extension','Sales','forma','us','16:00','Price the print-ready artwork and two packaging variants.',3),
    item('brief','Review product brief','Projects','orbit','us','09:00','Sam approved the brief. The team can move to prototyping.',0,true)
  ]}
}
