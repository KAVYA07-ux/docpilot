'use server'

import { createClient } from '@/lib/supabase/server'
import Groq from 'groq-sdk'

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
})

export async function askAiAboutSales(query: string, regionId: string) {
  try {
    const supabase = await createClient()
    
    // Fetch the raw data (No limit, we want the full dataset for accurate aggregation)
    const { data: salesData, error } = await supabase
      .from('sales_data')
      .select('*')
      .eq('region_id', regionId)
      .limit(10000)

    if (error) throw error

    if (!salesData || salesData.length === 0) {
      return "I don't have any sales data for your region yet. Please upload an Excel file first."
    }

    // Pre-aggregate the data and mathematically calculate growth
    const zoneData = new Map<string, Map<string, number>>()
    const regionData = new Map<string, Map<string, number>>()
    const repData = new Map<string, Map<string, number>>()

    salesData.forEach(d => {
      const zone = d.zone_name || 'Unknown'
      const region = d.product_name || 'Unknown' // FileUpload mapped REGN_CD to product_name
      const rep = d.sales_rep_name || 'Unknown' // FileUpload mapped NO_MR to sales_rep_name
      const month = d.month
      
      if (!zoneData.has(zone)) zoneData.set(zone, new Map())
      const zMonthMap = zoneData.get(zone)!
      zMonthMap.set(month, (zMonthMap.get(month) || 0) + Number(d.revenue))
      
      if (!regionData.has(region)) regionData.set(region, new Map())
      const rMonthMap = regionData.get(region)!
      rMonthMap.set(month, (rMonthMap.get(month) || 0) + Number(d.revenue))
    })

    function formatDataString(title: string, dataMap: Map<string, Map<string, number>>, includeMonths: boolean = true) {
      let str = `[${title}]\n`
      for (const [key, monthMap] of dataMap.entries()) {
        str += `${title.slice(0, -1)}: ${key}\n`
        const sortedMonths = Array.from(monthMap.entries()).sort((a, b) => a[0].localeCompare(b[0]))
        
        let firstRev = sortedMonths.length > 0 ? sortedMonths[0][1] : 0
        let lastRev = sortedMonths.length > 0 ? sortedMonths[sortedMonths.length - 1][1] : 0
        
        let totalGrowthStr = "N/A"
        if (sortedMonths.length >= 2 && firstRev !== 0) {
          const growth = ((lastRev - firstRev) / firstRev) * 100
          const sign = growth >= 0 ? "+" : ""
          totalGrowthStr = `${sign}${growth.toFixed(2)}% (from ${sortedMonths[0][0]} to ${sortedMonths[sortedMonths.length - 1][0]})`
        }

        str += `  - Total Growth Over Period: ${totalGrowthStr}\n`
        
        if (includeMonths) {
          str += `  - Monthly Breakdown:\n`
          let prevRev: number | null = null
          for (const [month, rev] of sortedMonths) {
            let growthStr = "N/A"
            if (prevRev !== null && prevRev !== 0) {
              const growth = ((rev - prevRev) / prevRev) * 100
              const sign = growth >= 0 ? "+" : ""
              growthStr = `${sign}${growth.toFixed(2)}%`
            }
            str += `      - ${month}: $${rev.toFixed(2)} | MoM Growth: ${growthStr}\n`
            prevRev = rev
          }
        }
        str += "\n"
      }
      return str
    }

    const zoneString = formatDataString('ZONES', zoneData, true)
    const regionString = formatDataString('REGIONS', regionData, false) // Condensed to save tokens

    const prompt = `You are a strict data analyst. Answer the user's question using ONLY the provided formatted math strings.
      Do not invent numbers. Look for "Total Growth Over Period" to determine overall growth accurately.
      
      DATA:
      ${zoneString}
      ${regionString}

The user asks: "${query}"

Provide a concise, accurate, and professional answer based ONLY on the data provided above. 
CRITICAL RULES:
1. Do NOT perform any math or percentage calculations yourself. Use the exact "Growth vs Prev Month" percentages provided in the data above.
2. If asked which zone grew the most, simply look for the highest positive percentage in the data.
3. Distinguish between different zones properly.
4. If there is no previous month to compare to, state that growth cannot be calculated.

Format the response nicely.`

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: 'user', content: prompt }
      ],
      model: 'llama-3.1-8b-instant',
      temperature: 0.2,
    })

    return chatCompletion.choices[0]?.message?.content || "I couldn't generate an answer."

  } catch (error: any) {
    console.error("AI Error:", error)
    return "Sorry, I encountered an error while analyzing your data: " + (error.message || "Unknown error")
  }
}
