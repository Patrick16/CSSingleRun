# Data Model: C# Context Menu Project Management

## Entities

### 1. Temporary C# Project
- **Fields**:
  - Path (string)
  - AssociatedFile (string)
  - LanguageVersion (string)
  - Framework (string)
  - Packages (array of NuGetPackage)
  - CreatedAt (datetime)
  - Exported (bool)

### 2. NuGetPackage
- **Fields**:
  - Name (string)
  - Version (string)
  - Source (string)

### 3. UserExport
- **Fields**:
  - ExportPath (string)
  - ExportedAt (datetime)
  - ProjectReference (Temporary C# Project)

## Relationships
- Temporary C# Project has many NuGetPackages
- UserExport references a Temporary C# Project

## Validation Rules
- LanguageVersion and Framework must match installed .NET SDKs
- Package names/versions must be valid per NuGet feed
- ExportPath must be a valid, writable directory

## State Transitions
- Project: Created → Packages Added/Removed → Exported
- Package: Searched → Selected → Installed/Removed
- Export: Initiated → Completed
