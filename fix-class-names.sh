#!/bin/bash

# Script to capitalize class names in JSON translation values (NOT keys)
# Processes: public/locales/{en,es,ru}/*.json files
# Only modifies values like "Select 2 ducks" -> "Select 2 Ducks"
# Keys like "duck_description" remain unchanged

set -e

echo "Starting class name capitalization in translation files..."
echo "=============================================================="
echo ""
echo "📂 Processing: public/locales/en/, es/, ru/"
echo "📝 Target: JSON values only (keys will NOT be modified)"
echo ""
echo "=============================================================="

# Function to replace ALL occurrences in JSON values only (NOT in keys or URLs)
replace_in_json_values() {
    local search="$1"
    local replace="$2"
    local description="$3"
    local lang_dir="$4"
    
    echo ""
    echo "========================================="
    echo "[$lang_dir] Processing: $description"
    echo "  Pattern: '$search' -> '$replace'"
    echo "========================================="
    
    local files_changed=0
    
    # Find all JSON files in the language directory
    while IFS= read -r file; do
        echo "📄 Processing: $file"
        
        # Create a temporary file
        local temp_file="${file}.tmp"
        
        # Process the file line by line using awk
        awk -v search="$search" -v replace="$replace" '
        {
            line = $0
            
            # Check if this line contains a key-value pair (but not a URL)
            if (match(line, /"[^"]+":/) && line !~ /https?:\/\//) {
                # Find the colon position
                colon_pos = index(line, ":")
                
                # Split into key and value parts
                key_part = substr(line, 1, colon_pos)
                value_part = substr(line, colon_pos + 1)
                
                # Replace ALL occurrences in the value part only (using gsub for global replace)
                # Use word boundaries to match whole words only
                gsub("\\<" search "\\>", replace, value_part)
                
                # Reconstruct the line
                line = key_part value_part
            }
            
            print line
        }
        ' "$file" > "$temp_file"
        
        # Replace original file with modified version
        mv "$temp_file" "$file"
        
        # Check if file was actually modified
        if git diff --quiet "$file" 2>/dev/null; then
            echo "   ⏭️  No changes"
        else
            files_changed=$((files_changed + 1))
            echo "   ✅ Modified"
        fi
    done < <(find "./public/locales/$lang_dir" -type f -name "*.json" 2>/dev/null)
    
    echo ""
    echo "✅ Completed: $files_changed file(s) modified for '$description'"
}


# Process ENGLISH translations (en/)
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🇺🇸 PROCESSING ENGLISH TRANSLATIONS (en/)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Duck replacements
echo ""
echo "==== DUCK REPLACEMENTS (EN) ===="
replace_in_json_values 'duck' 'Duck' 'duck -> Duck (singular)' 'en'
replace_in_json_values 'ducks' 'Ducks' 'ducks -> Ducks (plural)' 'en'
replace_in_json_values 'duckling' 'Duckling' 'duckling -> Duckling' 'en'
replace_in_json_values 'ducklings' 'Ducklings' 'ducklings -> Ducklings' 'en'

# Turtle replacements
echo ""
echo "==== TURTLE REPLACEMENTS (EN) ===="
replace_in_json_values 'turtle' 'Turtle' 'turtle -> Turtle (singular)' 'en'
replace_in_json_values 'turtles' 'Turtles' 'turtles -> Turtles (plural)' 'en'

# Canine replacements
echo ""
echo "==== CANINE REPLACEMENTS (EN) ===="
replace_in_json_values 'canine' 'Canine' 'canine -> Canine (singular)' 'en'
replace_in_json_values 'canines' 'Canines' 'canines -> Canines (plural)' 'en'

# Feline replacements
echo ""
echo "==== FELINE REPLACEMENTS (EN) ===="
replace_in_json_values 'feline' 'Feline' 'feline -> Feline (singular)' 'en'
replace_in_json_values 'felines' 'Felines' 'felines -> Felines (plural)' 'en'

# Eagle replacements
echo ""
echo "==== EAGLE REPLACEMENTS (EN) ===="
replace_in_json_values 'eagle' 'Eagle' 'eagle -> Eagle (singular)' 'en'
replace_in_json_values 'eagles' 'Eagles' 'eagles -> Eagles (plural)' 'en'

# Mutant replacements
echo ""
echo "==== MUTANT REPLACEMENTS (EN) ===="
replace_in_json_values 'mutant' 'Mutant' 'mutant -> Mutant (singular)' 'en'
replace_in_json_values 'mutants' 'Mutants' 'mutants -> Mutants (plural)' 'en'

# Process SPANISH translations (es/) - only if English words exist
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🇪🇸 PROCESSING SPANISH TRANSLATIONS (es/)"
echo "   (Only capitalizing English words if found)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

replace_in_json_values 'duck' 'Duck' 'duck -> Duck' 'es'
replace_in_json_values 'ducks' 'Ducks' 'ducks -> Ducks' 'es'
replace_in_json_values 'turtle' 'Turtle' 'turtle -> Turtle' 'es'
replace_in_json_values 'turtles' 'Turtles' 'turtles -> Turtles' 'es'
replace_in_json_values 'canine' 'Canine' 'canine -> Canine' 'es'
replace_in_json_values 'canines' 'Canines' 'canines -> Canines' 'es'
replace_in_json_values 'feline' 'Feline' 'feline -> Feline' 'es'
replace_in_json_values 'felines' 'Felines' 'felines -> Felines' 'es'
replace_in_json_values 'eagle' 'Eagle' 'eagle -> Eagle' 'es'
replace_in_json_values 'eagles' 'Eagles' 'eagles -> Eagles' 'es'
replace_in_json_values 'mutant' 'Mutant' 'mutant -> Mutant' 'es'
replace_in_json_values 'mutants' 'Mutants' 'mutants -> Mutants' 'es'

# Process RUSSIAN translations (ru/) - only if English words exist
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🇷🇺 PROCESSING RUSSIAN TRANSLATIONS (ru/)"
echo "   (Only capitalizing English words if found)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

replace_in_json_values 'duck' 'Duck' 'duck -> Duck' 'ru'
replace_in_json_values 'ducks' 'Ducks' 'ducks -> Ducks' 'ru'
replace_in_json_values 'turtle' 'Turtle' 'turtle -> Turtle' 'ru'
replace_in_json_values 'turtles' 'Turtles' 'turtles -> Turtles' 'ru'
replace_in_json_values 'canine' 'Canine' 'canine -> Canine' 'ru'
replace_in_json_values 'canines' 'Canines' 'canines -> Canines' 'ru'
replace_in_json_values 'feline' 'Feline' 'feline -> Feline' 'ru'
replace_in_json_values 'felines' 'Felines' 'felines -> Felines' 'ru'
replace_in_json_values 'eagle' 'Eagle' 'eagle -> Eagle' 'ru'
replace_in_json_values 'eagles' 'Eagles' 'eagles -> Eagles' 'ru'
replace_in_json_values 'mutant' 'Mutant' 'mutant -> Mutant' 'ru'
replace_in_json_values 'mutants' 'Mutants' 'mutants -> Mutants' 'ru'

echo ""
echo "=============================================================="
echo "✅ Class name capitalization fix completed!"
echo ""
echo "📊 Summary:"
echo "   - English (en/): All class names capitalized in values"
echo "   - Spanish (es/): Only English words capitalized (if found)"
echo "   - Russian (ru/): Only English words capitalized (if found)"
echo "   - JSON keys remained unchanged"
echo ""
echo "=============================================================="

