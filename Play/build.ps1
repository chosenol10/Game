$ErrorActionPreference='Stop'
$here=$PSScriptRoot
$rule=Get-Content "$here/../Game/Assets/Core/MealRule.cs" -Raw
$values=[regex]::Matches($rule,'return ([^;]+);')
if($values.Count -ne 2){throw 'Unknown MealRule format'}
$expr=@($values | ForEach-Object {$_.Groups[1].Value})
foreach($s in $expr){if(($s -replace '\b(coins|hunger|food)\b|\d+|<=|>=|==|!=|&&|\|\||[()<>?: \t]','') -ne ''){throw 'Unsupported meal expression'}}
$html=Get-Content "$here/index.html" -Encoding UTF8 -Raw
foreach($path in 'vendor/three.min.js','rules.js','game.js'){
 $script=Get-Content "$here/$path" -Encoding UTF8 -Raw
 if($path -eq 'rules.js'){$script='function meal(coins,hunger,food){return ['+($expr -join ',')+']}'}
 $html=$html.Replace(('<script src="'+$path+'"></script>'),("<script>`n"+$script+"`n</script>"))
}
$license=Get-Content "$here/vendor/LICENSE" -Raw
New-Item -ItemType Directory -Force "$here/../build" | Out-Null
Set-Content "$here/../build/LangNho.html" -Encoding UTF8 -Value ($html+"`n<!-- "+$license+" -->")
