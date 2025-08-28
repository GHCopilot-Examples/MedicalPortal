using Xunit;

namespace MonasHealthCompany.Tests;

public class SimpleTest
{
    [Fact]
    public void SimpleTest_ShouldPass()
    {
        // Arrange & Act
        var result = 2 + 2;
        
        // Assert
        Assert.Equal(4, result);
    }
}
