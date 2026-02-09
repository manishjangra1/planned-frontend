export default function TestPage() {
  const renderContent = () => {
    switch ("test") {
      case "test":
        return <div>Test</div>
      default:
        return null
    }
  }

  const hasData = true;
  
  return (
    <div className="test">
      <div>Content</div>
    </div>
  )
}
